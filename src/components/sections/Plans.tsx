"use client";
import { useEffect, useRef, useState } from "react";
import type { Plan } from "@/catalog/types";
import { FAMILY_TITLE, groupPlans, visiblePlans, type PlanGroup } from "@/catalog/select";
import { formatILS, formatNum } from "@/catalog/pricing";
import { track } from "@/lib/analytics";
import { useAudience } from "../AudienceProvider";
import { useContent } from "../ContentProvider";
import { SectionHead } from "../ui/SectionHead";
import { Reveal } from "../ui/Reveal";
import { Icon } from "../ui/Icon";
import { PlanButton } from "./PlanButton";

/** מחיר: מחיר קודם (במקום), מחיר אתר, חודשי וכולל, חיסכון ומבצע. הכול מחושב מהתוכן. */
export function PriceBlock({ plan, compact = false }: { plan: Plan; compact?: boolean }) {
  const { price } = useContent();
  const p = price(plan);
  const unit = plan.billing === "one-time" ? "" : "לחודש";
  return (
    <div>
      {p.promo && <p className="mb-3 inline-block bg-gold px-2.5 py-1 text-xs font-bold text-ink">{p.promo.label}</p>}
      {p.hasDiscount && (
        <p className="text-sm text-bone/60">
          במקום: <s className="decoration-gold/70">{formatILS(p.storeMonthly)}</s> {unit}
        </p>
      )}
      <p className="mt-1 flex items-baseline gap-2">
        <span className={`font-num font-medium text-bone ${compact ? "text-5xl" : "text-6xl"}`} dir="ltr">{formatNum(p.siteMonthly)}</span>
        <span className="text-xl text-bone/80">₪</span>
        {unit && <span className="text-bone/60">{unit}</span>}
      </p>
      {plan.billing === "commitment" && (
        <p className="mt-2 text-sm leading-relaxed text-bone/65">
          סה״כ לתקופה: <b className="text-bone">{formatILS(p.siteTotal)}</b> ל-{p.months} חודשים{p.hasDiscount && <> (במקום {formatILS(p.storeTotal)})</>}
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
  if (!items.length) return null;
  return (
    <ul className="mt-8 space-y-3 border-t border-bone/10 pt-6">
      {items.map((f) => (
        <li key={f} className="flex items-start gap-3 font-light text-bone/80">
          <span className="mt-[.7em] h-px w-3 shrink-0 bg-gold" aria-hidden="true" /> {f}
        </li>
      ))}
    </ul>
  );
}

function Seg({ value, options, onChange, label }: { value: string; options: { v: string; l: string }[]; onChange: (v: string) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="mt-6 grid auto-cols-fr grid-flow-col border border-bone/15">
      {options.map((o) => (
        <button key={o.v} role="radio" aria-checked={value === o.v} onClick={() => onChange(o.v)}
          className={`h-11 px-2 text-sm font-medium transition ${value === o.v ? "bg-bone text-ink" : "text-bone/65 hover:text-bone"}`}>{o.l}</button>
      ))}
    </div>
  );
}

const defaultPick = (g: PlanGroup) => (g.plans.find((p) => p.badge) ?? g.plans[g.plans.length - 1]).id;

function GroupCard({ group, picked, onPick, featured, delay }: { group: PlanGroup; picked: string | undefined; onPick: (id: string) => void; featured: boolean; delay: number }) {
  const plan = group.plans.find((p) => p.id === picked) ?? group.plans.find((p) => p.id === defaultPick(group))!;
  const single = group.plans.length === 1;
  const badge = group.plans.find((p) => p.badge)?.badge;
  return (
    <Reveal delay={delay} className={`relative flex flex-col border p-7 md:p-10 ${featured ? "border-gold bg-ink" : "border-bone/10 bg-ink/60"}`}>
      {badge && <span className="absolute -top-px right-7 bg-gold px-3 py-1.5 text-xs font-bold text-ink md:right-10">{badge}</span>}
      <h3 className="display text-5xl">{single ? plan.name : FAMILY_TITLE[group.family]}</h3>
      {plan.tagline && <p className="mt-2 font-light text-bone/65">{plan.tagline}</p>}
      {!single && (
        <Seg label={`בחירת ${FAMILY_TITLE[group.family]}`} value={plan.id} onChange={onPick}
          options={group.plans.map((p) => ({ v: p.id, l: p.shortName }))} />
      )}
      <div className="mt-6"><PriceBlock plan={plan} /></div>
      <Features items={plan.features} />
      <div className="mt-auto pt-8"><PlanButton plan={plan} place="plans" className="w-full" /></div>
    </Reveal>
  );
}

/** 9. מסלולי ההצטרפות – לפי המתחם שנבחר. */
export function Plans() {
  const ref = useRef<HTMLElement>(null);
  const { audience } = useAudience();
  const { content, t } = useContent();
  const [picks, setPicks] = useState<Record<string, string>>({});
  const groups = groupPlans(visiblePlans(content, audience));
  const trial = groups.find((g) => g.family === "trial")?.plans[0];
  const rest = groups.filter((g) => g.family !== "trial");
  const intro = content.copy.plansIntro;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { track("view_plans", { audience }); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [audience]);

  return (
    <section ref={ref} id="plans" className="relative isolate overflow-hidden surface py-28 md:py-40">
      <div className="pointer-events-none absolute inset-0 -z-10 glow-top" />
      <div aria-hidden="true" className="phoenix-mark pointer-events-none absolute -top-10 left-1/2 -z-10 aspect-square w-[40rem] max-w-[110vw] -translate-x-1/2 opacity-[.04]" />
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <SectionHead index="07" eyebrow={`מסלולים · ${content.copy[audience].label}`} title={t(intro.title)} sub={t(intro.sub)} />

        {trial && (
          <Reveal className="mb-6 grid items-center gap-8 border border-gold/50 bg-ink p-7 md:grid-cols-[1.4fr_1fr_auto] md:p-10">
            <div>
              <p className="text-sm text-gold">הדרך הכי קלה להתחיל</p>
              <h3 className="display mt-3 text-5xl md:text-6xl">{trial.name}</h3>
              {trial.tagline && <p className="mt-3 font-light text-bone/75">{trial.tagline}</p>}
            </div>
            <PriceBlock plan={trial} />
            <div className="md:w-64"><PlanButton plan={trial} place="plans_trial" label={`מתחילים ${trial.shortName}`} className="w-full" /></div>
          </Reveal>
        )}

        {rest.length > 0 && (
          <div className={`grid gap-6 lg:items-stretch ${rest.length >= 3 ? "lg:grid-cols-3" : rest.length === 2 ? "lg:grid-cols-2" : ""}`}>
            {rest.map((g, i) => (
              <GroupCard key={`${audience}-${g.family}`} group={g} delay={i * 80} featured={g.plans.some((p) => p.badge)}
                picked={picks[g.family]} onPick={(id) => setPicks((s) => ({ ...s, [g.family]: id }))} />
            ))}
          </div>
        )}

        {!trial && rest.length === 0 && <p className="text-center text-bone/70">המסלולים למתחם זה יתעדכנו בקרוב. מוזמנים לדבר איתנו.</p>}

        {intro.trust && (
          <p className="mt-10 text-center text-sm text-bone/60">
            <Icon name="shield" className="me-1 inline size-4 text-gold" />
            {t(intro.trust)}
          </p>
        )}
      </div>
    </section>
  );
}
