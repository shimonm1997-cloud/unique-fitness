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
        <p className="text-sm text-mute">
          במקום: <s className="decoration-gold/60">{formatILS(p.storeMonthly)}</s> {unit}
        </p>
      )}
      <p className="mt-1 flex items-baseline gap-2">
        <span className="font-display text-5xl font-bold text-gold-grad" dir="ltr">{p.siteMonthly.toLocaleString("he-IL")}</span>
        <span className="text-lg font-bold">₪</span>
        {unit && <span className="text-mute">{unit}</span>}
      </p>
      {plan.billing === "commitment" && (
        <p className="mt-1 text-sm text-mute">
          תשלום מראש: <b className="text-bone">{formatILS(p.siteTotal)}</b> ל-{p.months} חודשים{p.hasDiscount && <> (במקום {formatILS(p.storeTotal)})</>}
          {p.installments > 1 && <><br />עד {p.installments} תשלומים בכרטיס אשראי</>}
        </p>
      )}
      {p.hasDiscount && (
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gold/12 px-3 py-1 text-sm font-semibold text-gold-hi">
          חוסכים {formatILS(plan.billing === "commitment" ? p.totalSaving : p.monthlySaving)}
          {plan.billing === "monthly" && " בחודש"} ({p.savingPercent}%) ברכישה באתר
        </p>
      )}
    </div>
  );
}

function Features({ items }: { items: string[] }) {
  return (
    <ul className="mt-6 space-y-2.5">
      {items.map((f) => (
        <li key={f} className="flex items-start gap-2.5 text-bone/85">
          <Icon name="check" className="mt-0.5 size-5 shrink-0 text-gold" /> {f}
        </li>
      ))}
    </ul>
  );
}

function BuyButton({ plan, label = "לרכישה באתר" }: { plan: Plan; label?: string }) {
  return (
    <Button href={buyHref(plan)} cta={`buy_${plan.id}`} className="mt-7 w-full">
      {label}
    </Button>
  );
}

function Seg<T extends string | number>({ value, options, onChange, label }: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="mt-5 grid auto-cols-fr grid-flow-col rounded-2xl border border-white/10 bg-ink p-1">
      {options.map((o) => (
        <button key={String(o.v)} role="radio" aria-checked={value === o.v} onClick={() => onChange(o.v)}
          className={`h-10 rounded-xl text-sm font-bold transition ${value === o.v ? "bg-white/10 text-gold-hi" : "text-mute hover:text-bone"}`}>{o.l}</button>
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

  const card = "flex flex-col rounded-3xl border p-7 md:p-8";
  return (
    <section ref={ref} id="plans" className="relative border-y border-white/5 bg-coal py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHead eyebrow="בחרו את מסלול ההצלחה שלכם" title={<>המסלולים של יוניק</>} sub={<>ברכישה באתר: <b className="text-gold-hi">10% הנחה על כל מסלול</b> לעומת רכישה במקום. תשלום מאובטח, בלי לחכות לשיחה.</>} />

        {/* חודש היכרות — הצעת הכניסה */}
        <Reveal className="mb-6 grid items-center gap-6 overflow-hidden rounded-3xl border border-gold/40 bg-gradient-to-l from-gold/15 via-gold/5 to-transparent p-7 md:grid-cols-[1.4fr_1fr_auto] md:p-9">
          <div>
            <p className="text-sm font-semibold tracking-[.2em] text-gold">הדרך הכי קלה להתחיל</p>
            <h3 className="mt-2 text-3xl font-black">{trial.name}</h3>
            <p className="mt-2 text-bone/80">{trial.tagline}</p>
          </div>
          <PriceBlock plan={trial} />
          <div className="md:w-56"><BuyButton plan={trial} label="מתחילים חודש היכרות" /></div>
        </Reveal>

        <div className="grid gap-6 lg:grid-cols-3">
          <Reveal className={`${card} border-white/10 bg-ink`}>
            <Icon name="users" className="size-8 text-gold" />
            <h3 className="mt-4 text-2xl font-black">אימונים קבוצתיים</h3>
            <p className="text-mute">בהדרכה מלאה · חודש בחודשו</p>
            <Seg label="מספר אימונים בשבוע" value={groupId} onChange={setGroupId} options={[{ v: "group-1", l: "1 בשבוע" }, { v: "group-2", l: "עד 2" }, { v: "group-3", l: "עד 3" }]} />
            <div className="mt-6"><PriceBlock plan={group} /></div>
            <Features items={group.features} />
            <div className="mt-auto"><BuyButton plan={group} /></div>
          </Reveal>

          <Reveal delay={80} className={`${card} relative border-gold/60 bg-gradient-to-b from-graphite to-ink shadow-[0_30px_80px_-30px_rgba(194,133,44,.45)]`}>
            <span className="absolute -top-3 right-7 rounded-full bg-gold-grad px-3 py-1 text-xs font-black text-ink">הכי משתלם</span>
            <Icon name="clock" className="size-8 text-gold" />
            <h3 className="mt-4 text-2xl font-black">מנוי התמדה</h3>
            <p className="text-mute">3 אימונים בשבוע · {commit.tagline}</p>
            <Seg label="משך המנוי" value={commitId} onChange={setCommitId} options={[{ v: "commit-6", l: "חצי שנה" }, { v: "commit-12", l: "שנה" }]} />
            <div className="mt-6"><PriceBlock plan={commit} /></div>
            <Features items={commit.features} />
            <div className="mt-auto"><BuyButton plan={commit} /></div>
          </Reveal>

          <Reveal delay={160} className={`${card} border-white/10 bg-ink`}>
            <Icon name="star" className="size-8 text-gold" />
            <h3 className="mt-4 text-2xl font-black">{vip.name}</h3>
            <p className="text-mute">{vip.tagline}</p>
            <div className="mt-6"><PriceBlock plan={vip} /></div>
            <Features items={vip.features} />
            <div className="mt-auto"><BuyButton plan={vip} /></div>
          </Reveal>
        </div>

        <p className="mt-8 text-center text-sm text-mute">
          <Icon name="shield" className="me-1 inline size-4 text-gold" />
          תשלום מאובטח דרך חברת סליקה מורשית · פרטי האשראי לא נשמרים אצלנו
        </p>
      </div>
    </section>
  );
}
