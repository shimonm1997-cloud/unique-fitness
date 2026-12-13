"use client";
import { useEffect, useRef, useState } from "react";
import { getPlan, type Plan } from "@/content/plans";
import { buyHref, formatILS, priceFor } from "@/lib/pricing";
import { track } from "@/lib/analytics";
import { SectionHead } from "../ui/SectionHead";
import { Reveal } from "../ui/Reveal";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

function PriceBlock({ plan }: { plan: Plan }) {
  const p = priceFor(plan);
  const unit = plan.billing === "one-time" ? "" : "לחודש";
  return (
    <div>
      {p.hasDiscount && (
        <p className="text-sm text-bone/50">
          במקום: <s className="decoration-gold/60">{formatILS(p.storeMonthly)}</s> {unit}
        </p>
      )}
      <p className="mt-1 flex items-baseline gap-2">
        <span className="font-num text-6xl font-medium text-bone" dir="ltr">{p.siteMonthly.toLocaleString("he-IL")}</span>
        <span className="text-xl text-bone/80">₪</span>
        {unit && <span className="text-bone/50">{unit}</span>}
      </p>
      {plan.billing === "commitment" && (
        <p className="mt-2 text-sm leading-relaxed text-bone/60">
          תשלום מראש: <b className="text-bone">{formatILS(p.siteTotal)}</b> ל-{p.months} חודשים{p.hasDiscount && <> (במקום {formatILS(p.storeTotal)})</>}
          {p.installments > 1 && <><br />עד {p.installments} תשלומים בכרטיס אשראי</>}
        </p>
      )}
      {p.hasDiscount && (
        <p className="mt-4 text-sm font-medium text-gold-hi">
          חוסכים {formatILS(plan.billing === "commitment" ? p.totalSaving : p.monthlySaving)}
          {plan.billing === "monthly" && " בחודש"} ({p.savingPercent}%) ברכישה באתר
        </p>
      )}
    </div>
  );
}

function Features({ items }: { items: string[] }) {
  return (
    <ul className="mt-8 border-t border-white/10 pt-6 space-y-3">
      {items.map((f) => (
        <li key={f} className="flex items-start gap-3 font-light text-bone/80">
          <span className="mt-[.7em] h-px w-3 shrink-0 bg-gold" aria-hidden="true" /> {f}
        </li>
      ))}
    </ul>
  );
}

function BuyButton({ plan, label = "לרכישה באתר" }: { plan: Plan; label?: string }) {
  return (
    <Button href={buyHref(plan)} cta={`buy_${plan.id}`} className="mt-8 w-full">
      {label}
    </Button>
  );
}

function Seg<T extends string | number>({ value, options, onChange, label }: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="mt-6 grid auto-cols-fr grid-flow-col border border-white/15">
      {options.map((o) => (
        <button key={String(o.v)} role="radio" aria-checked={value === o.v} onClick={() => onChange(o.v)}
          className={`h-11 text-sm font-medium transition ${value === o.v ? "bg-bone text-ink" : "text-bone/60 hover:text-bone"}`}>{o.l}</button>
      ))}
    </div>
  );
}

export function Plans() {
  const ref = useRef<HTMLElement>(null);
  const [groupId, setGroupId] = useState("group-3");
  const [commitId, setCommitId] = useState("commit-12");
  const trial = getPlan("trial-month")!;
  const group = getPlan(groupId)!;
  const commit = getPlan(commitId)!;
  const vip = getPlan("vip")!;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { track("view_plans"); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const card = "flex flex-col border p-7 md:p-10";
  return (
    <section ref={ref} id="plans" className="relative isolate overflow-hidden bg-coal py-28 md:py-40">
      <div className="pointer-events-none absolute inset-0 -z-10 glow-top" />
      <p aria-hidden="true" className="display outline-faint pointer-events-none absolute -top-6 left-1/2 -z-10 -translate-x-1/2 select-none text-[22rem] md:text-[34rem]" dir="ltr">10%</p>
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <SectionHead index="08" eyebrow="מסלולים" title={<>המסלולים של יוניק.</>} sub={<>ברכישה באתר: <b className="text-gold-hi">10% הנחה על כל מסלול</b> לעומת רכישה במקום. תשלום מאובטח, בלי לחכות לשיחה.</>} />

        {/* חודש היכרות — הצעת הכניסה */}
        <Reveal className="mb-6 grid items-center gap-8 border border-gold/50 bg-ink p-7 md:grid-cols-[1.4fr_1fr_auto] md:p-10">
          <div>
            <p className="text-sm text-gold">הדרך הכי קלה להתחיל</p>
            <h3 className="display mt-3 text-5xl md:text-6xl">{trial.name}</h3>
            <p className="mt-3 font-light text-bone/75">{trial.tagline}</p>
          </div>
          <PriceBlock plan={trial} />
          <div className="md:w-64 [&_a]:mt-0"><BuyButton plan={trial} label="מתחילים חודש היכרות" /></div>
        </Reveal>

        <div className="grid gap-6 lg:grid-cols-3 lg:items-stretch">
          <Reveal className={`${card} border-white/10 bg-ink/60`}>
            <h3 className="display text-5xl">אימונים קבוצתיים</h3>
            <p className="mt-2 font-light text-bone/60">בהדרכה מלאה · חודש בחודשו</p>
            <Seg label="מספר אימונים בשבוע" value={groupId} onChange={setGroupId} options={[{ v: "group-1", l: "1 בשבוע" }, { v: "group-2", l: "עד 2" }, { v: "group-3", l: "עד 3" }]} />
            <div className="mt-6"><PriceBlock plan={group} /></div>
            <Features items={group.features} />
            <div className="mt-auto"><BuyButton plan={group} /></div>
          </Reveal>

          <Reveal delay={80} className={`${card} relative border-gold bg-ink`}>
            <span className="absolute -top-px right-7 bg-gold px-3 py-1.5 text-xs font-bold text-ink md:right-10">הכי משתלם</span>
            <h3 className="display text-5xl">מנוי התמדה</h3>
            <p className="mt-2 font-light text-bone/60">3 אימונים בשבוע · {commit.tagline}</p>
            <Seg label="משך המנוי" value={commitId} onChange={setCommitId} options={[{ v: "commit-6", l: "חצי שנה" }, { v: "commit-12", l: "שנה" }]} />
            <div className="mt-6"><PriceBlock plan={commit} /></div>
            <Features items={commit.features} />
            <div className="mt-auto"><BuyButton plan={commit} /></div>
          </Reveal>

          <Reveal delay={160} className={`${card} border-white/10 bg-ink/60`}>
            <h3 className="display text-5xl">{vip.name}</h3>
            <p className="mt-2 font-light text-bone/60">{vip.tagline}</p>
            <div className="mt-6"><PriceBlock plan={vip} /></div>
            <Features items={vip.features} />
            <div className="mt-auto"><BuyButton plan={vip} /></div>
          </Reveal>
        </div>

        <p className="mt-10 text-center text-sm text-bone/50">
          <Icon name="shield" className="me-1 inline size-4 text-gold" />
          תשלום מאובטח דרך חברת סליקה מורשית · פרטי האשראי לא נשמרים אצלנו
        </p>
      </div>
    </section>
  );
}
