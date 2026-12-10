"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { PlanPricing } from "@/lib/pricing";
import { formatILS } from "@/lib/pricing";
import { getPlan } from "@/content/plans";
import { track, getStoredUtm } from "@/lib/analytics";
import { whatsappLink } from "@/content/site";
import { useAudience } from "@/components/AudienceProvider";
import { Icon } from "@/components/ui/Icon";

type Opt = { id: string; name: string; price: PlanPricing; billing: string; months: number };

function keyFor(planId: string) {
  const k = `uf_idem_${planId}`;
  let v = sessionStorage.getItem(k);
  if (!v) { v = crypto.randomUUID(); sessionStorage.setItem(k, v); }
  return v;
}

export function JoinForm({ initialPlanId, options, cancelled }: { initialPlanId: string; options: Opt[]; cancelled: boolean }) {
  const { audience, setAudience } = useAudience();
  const router = useRouter();
  const [planId, setPlanId] = useState(initialPlanId);
  const [status, setStatus] = useState<"idle" | "sending" | "manual" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [manualText, setManualText] = useState("");
  const submitted = useRef(false);
  const started = useRef(false);
  const opt = useMemo(() => options.find((o) => o.id === planId)!, [options, planId]);
  const plan = getPlan(planId)!;

  useEffect(() => {
    track("begin_checkout", { plan: planId, value: opt.price.chargeNow, currency: "ILS" });
    // מעקב נטישה: יצא מהעמוד אחרי שהתחיל למלא ולא שלח
    const onHide = () => {
      if (document.visibilityState === "hidden" && started.current && !submitted.current) track("checkout_abandon", { plan: planId });
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planId]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const fd = new FormData(e.currentTarget);
    const payload = {
      planId,
      fullName: String(fd.get("fullName") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      email: String(fd.get("email") ?? ""),
      audience,
      acceptTerms: fd.get("acceptTerms") === "on",
      acceptHealth: fd.get("acceptHealth") === "on",
      marketingOptIn: fd.get("marketingOptIn") === "on",
      company: String(fd.get("company") ?? ""),
      idempotencyKey: keyFor(planId),
      utm: getStoredUtm(),
    };
    setStatus("sending"); setError(null); setFieldErrors({});
    submitted.current = true;
    track("add_payment_info", { plan: planId, value: opt.price.chargeNow, currency: "ILS" });
    try {
      const r = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const d = await r.json();
      if (!r.ok) { setStatus("error"); setError(d.error ?? "שגיאה"); setFieldErrors(d.fields ?? {}); submitted.current = false; return; }
      if (d.mode === "redirect" && d.url) { window.location.href = d.url; return; }
      if (d.mode === "paid" && d.orderId) { router.push(`/join/success?order=${d.orderId}`); return; }
      // סליקה עוד לא מחוברת → המשך בוואטסאפ עם כל הפרטים
      track("lead_submit", { plan: planId, mode: "manual" });
      setManualText(`היי, אני רוצה להצטרף ל-UNIQUE 🙌\nמסלול: ${opt.name}\nמחיר אתר: ${formatILS(opt.price.chargeNow)}${opt.billing === "monthly" ? " לחודש" : opt.billing === "commitment" ? ` (עד ${opt.price.installments} תשלומים)` : ""}\nשם: ${payload.fullName}\nטלפון: ${payload.phone}\nמייל: ${payload.email}\nמתחם: ${audience === "men" ? "גברים" : "נשים"}`);
      setStatus("manual");
    } catch {
      setStatus("error"); setError("אין חיבור. בדקו את האינטרנט ונסו שוב."); submitted.current = false;
    }
  }

  if (status === "manual") {
    const wa = whatsappLink(manualText);
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-gold/40 bg-coal p-8 text-center">
        <h1 className="text-3xl font-black">כמעט שם!</h1>
        <p className="mt-3 text-bone/80">התשלום המקוון באתר עדיין לא פעיל. שלחו לנו את הפרטים בוואטסאפ ונשלים את ההצטרפות במחיר האתר – <b className="text-gold-hi">{formatILS(opt.price.chargeNow)}</b>.</p>
        {wa ? (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex h-14 items-center justify-center rounded-full bg-[#25D366] px-8 text-lg font-bold text-white">שליחת הפרטים בוואטסאפ</a>
        ) : (
          <p className="mt-6 rounded-xl border border-dashed border-gold/40 p-4 text-sm text-gold-hi">TODO: להגדיר NEXT_PUBLIC_WHATSAPP_NUMBER</p>
        )}
      </div>
    );
  }

  const err = (k: string) => fieldErrors[k]?.[0];
  const input = "mt-1.5 h-13 w-full rounded-xl border border-white/12 bg-ink px-4 text-base text-bone placeholder:text-mute/60 focus:border-gold focus:outline-none";
  const onFirstInput = () => { if (!started.current) { started.current = true; track("checkout_form_start", { plan: planId }); } };

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_380px]">
      <form onSubmit={onSubmit} onInput={onFirstInput} noValidate className="order-2 md:order-1">
        <h1 className="text-3xl font-black md:text-4xl">עוד רגע ואת/ה בפנים.</h1>
        <p className="mt-2 text-mute">ממלאים פרטים, עוברים לתשלום מאובטח, וזהו.</p>
        {cancelled && <p className="mt-5 rounded-xl border border-gold/30 bg-gold/5 p-4 text-sm">התשלום בוטל. אפשר לנסות שוב – לא בוצע חיוב.</p>}

        <fieldset className="mt-8">
          <legend className="text-sm font-bold">מתחם</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(["men", "women"] as const).map((a) => (
              <label key={a} className={`flex h-12 cursor-pointer items-center justify-center rounded-xl border text-sm font-bold transition ${audience === a ? "border-gold bg-gold/10 text-gold-hi" : "border-white/12 text-mute"}`}>
                <input type="radio" name="audience" value={a} checked={audience === a} onChange={() => setAudience(a)} className="sr-only" />
                {a === "men" ? "מתחם הגברים" : "מתחם הנשים"}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 grid gap-5">
          <label className="block text-sm font-bold">שם מלא
            <input name="fullName" autoComplete="name" required className={input} aria-invalid={!!err("fullName")} />
            {err("fullName") && <span className="mt-1 block text-sm text-red-400">{err("fullName")}</span>}
          </label>
          <label className="block text-sm font-bold">טלפון נייד
            <input name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="050-0000000" required className={`${input} text-right`} aria-invalid={!!err("phone")} />
            {err("phone") && <span className="mt-1 block text-sm text-red-400">{err("phone")}</span>}
          </label>
          <label className="block text-sm font-bold">מייל
            <input name="email" type="email" inputMode="email" autoComplete="email" dir="ltr" required className={`${input} text-right`} aria-invalid={!!err("email")} />
            {err("email") && <span className="mt-1 block text-sm text-red-400">{err("email")}</span>}
          </label>
          {/* honeypot */}
          <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        </div>

        <div className="mt-6 space-y-3 text-sm">
          <label className="flex gap-3"><input type="checkbox" name="acceptTerms" required className="mt-0.5 size-5 accent-[#c2852c]" />
            <span>קראתי ואני מאשר/ת את <Link href="/terms" target="_blank" className="text-gold underline">התקנון ותנאי הביטול</Link>.</span></label>
          <label className="flex gap-3"><input type="checkbox" name="acceptHealth" required className="mt-0.5 size-5 accent-[#c2852c]" />
            <span>ידוע לי שלפני האימון הראשון יש למלא הצהרת בריאות.</span></label>
          <label className="flex gap-3"><input type="checkbox" name="marketingOptIn" className="mt-0.5 size-5 accent-[#c2852c]" />
            <span className="text-mute">אשמח לקבל עדכונים והטבות מ-UNIQUE (לא חובה).</span></label>
        </div>

        {error && <p role="alert" className="mt-5 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm">{error}</p>}

        <button type="submit" disabled={status === "sending"} className="mt-7 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-gold-grad text-lg font-bold text-ink transition disabled:opacity-60">
          {status === "sending" ? "מעבירים לתשלום…" : <>למעבר לתשלום מאובטח · {formatILS(opt.price.chargeNow)}</>}
        </button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-mute"><Icon name="shield" className="size-4 text-gold" />התשלום מתבצע בעמוד מאובטח של חברת הסליקה. פרטי האשראי לא נשמרים אצלנו.</p>
      </form>

      <aside className="order-1 h-fit rounded-3xl border border-white/10 bg-coal p-6 md:order-2 md:sticky md:top-6">
        <label className="block text-sm text-mute">המסלול שבחרת
          <select value={planId} onChange={(e) => { setPlanId(e.target.value); track("select_plan", { plan: e.target.value }); }} className="mt-1.5 h-12 w-full rounded-xl border border-white/12 bg-ink px-3 text-base font-bold text-bone">
            {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </label>
        <ul className="mt-5 space-y-2 text-sm">
          {plan.features.map((f) => <li key={f} className="flex gap-2"><Icon name="check" className="size-4 shrink-0 text-gold" />{f}</li>)}
        </ul>
        <dl className="mt-6 space-y-2 border-t border-white/8 pt-5 text-sm">
          {opt.price.hasDiscount && <div className="flex justify-between"><dt className="text-mute">מחיר במקום</dt><dd><s>{formatILS(opt.price.storeMonthly)}</s></dd></div>}
          <div className="flex justify-between text-base font-bold"><dt>מחיר באתר{opt.billing === "one-time" ? "" : " לחודש"}</dt><dd className="text-gold-hi">{formatILS(opt.price.siteMonthly)}</dd></div>
          {opt.billing === "commitment" && <div className="flex justify-between"><dt className="text-mute">תשלום מראש ל-{opt.months} חודשים</dt><dd className="font-bold">{formatILS(opt.price.siteTotal)}</dd></div>}
          {opt.billing === "commitment" && opt.price.installments > 1 && <div className="flex justify-between"><dt className="text-mute">פריסה</dt><dd>עד {opt.price.installments} תשלומים</dd></div>}
          {opt.price.hasDiscount && <div className="flex justify-between text-gold-hi"><dt>החיסכון שלך</dt><dd>{formatILS(opt.billing === "commitment" ? opt.price.totalSaving : opt.price.monthlySaving)}{opt.billing === "monthly" ? " בחודש" : ""} ({opt.price.savingPercent}%)</dd></div>}
        </dl>
        {opt.billing === "monthly" && <p className="mt-4 text-xs text-mute">חודש בחודשו. בביטול יחויב גם החודש העוקב.</p>}
        {opt.billing === "one-time" && <p className="mt-4 text-xs text-mute">ללא התחייבות.</p>}
      </aside>
    </div>
  );
}
