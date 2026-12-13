"use client";
import { useState } from "react";
import { quizQuestions, recommend, type QuizAnswers } from "@/lib/quiz";
import { getPlan } from "@/content/plans";
import { buyHref, formatILS, priceFor } from "@/lib/pricing";
import { track } from "@/lib/analytics";
import { useAudience } from "../AudienceProvider";
import type { Audience } from "@/content/copy";
import { SectionHead } from "../ui/SectionHead";
import { Button } from "../ui/Button";

export function Quiz() {
  const { setAudience } = useAudience();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const total = quizQuestions.length;
  const done = step >= total;

  const answer = (key: keyof QuizAnswers, value: string | number) => {
    if (step === 0) track("quiz_start");
    const next = { ...answers, [key]: value } as QuizAnswers;
    setAnswers(next);
    if (key === "audience") setAudience(value as Audience);
    track("quiz_answer", { question: key, answer: String(value) });
    if (step + 1 >= total) {
      const r = recommend(next);
      track("quiz_complete", { plan: r.planId });
    }
    setStep(step + 1);
  };

  const rec = done ? recommend(answers) : null;
  const plan = rec ? getPlan(rec.planId) : null;
  const alt = rec?.alternativeId ? getPlan(rec.alternativeId) : null;
  const q = quizQuestions[step];

  return (
    <section id="quiz" className="glow-side border-y border-white/8 py-28 md:py-40">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 md:px-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <SectionHead index="07" eyebrow="לא בטוחים מה מתאים?" title="5 שאלות. מסלול אחד." sub="עונים בחצי דקה ומקבלים את המסלול שמתאים למטרה, לניסיון ולזמן שלכם." className="mb-0!" />
        <div aria-live="polite">
          <div className="mb-10 flex items-center gap-4">
            <div className="h-px flex-1 bg-white/15" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(step, total)} aria-label="התקדמות בשאלון">
              <div className="h-px bg-gold transition-all duration-500" style={{ width: `${(Math.min(step, total) / total) * 100}%` }} />
            </div>
            <span className="font-num text-sm text-bone/60" dir="ltr">{String(Math.min(step + 1, total)).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
          </div>

          {!done && q && (
            <div key={q.key} className="animate-rise">
              <h3 className="display text-5xl md:text-6xl">{q.title}</h3>
              <div className="mt-8 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
                {q.options.map((o) => (
                  <button key={String(o.value)} onClick={() => answer(q.key, o.value)}
                    className="group flex min-h-20 items-center justify-between bg-ink px-6 py-5 text-start text-lg transition hover:bg-graphite">
                    {o.label}
                    <span aria-hidden="true" className="text-gold opacity-0 transition group-hover:opacity-100">←</span>
                  </button>
                ))}
              </div>
              {step > 0 && <button onClick={() => setStep(step - 1)} className="mt-6 text-sm text-bone/50 hover:text-bone">→ חזרה לשאלה הקודמת</button>}
            </div>
          )}

          {done && plan && rec && (
            <div className="animate-rise">
              <p className="text-sm text-gold">המסלול שמתאים לך</p>
              <h3 className="display mt-4 text-6xl md:text-7xl">{plan.name}</h3>
              <p className="mt-6 max-w-lg text-lg font-light leading-relaxed text-bone/80">{rec.reason}</p>
              <p className="mt-6 text-lg">
                באתר: <b className="text-gold-hi">{formatILS(priceFor(plan).siteMonthly)}</b>{plan.billing !== "one-time" && " לחודש"}{plan.billing === "commitment" && ` · ${formatILS(priceFor(plan).siteTotal)} מראש בתשלומים`}
                {priceFor(plan).hasDiscount && <span className="text-bone/50"> (במקום <s>{formatILS(plan.storeMonthly)}</s>)</span>}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button href={buyHref(plan)} size="lg" cta={`quiz_buy_${plan.id}`}>להצטרפות ל{plan.shortName}</Button>
                {alt && <Button href={buyHref(alt)} size="lg" variant="ghost" arrow={false} cta={`quiz_alt_${alt.id}`}>או: {alt.name}</Button>}
              </div>
              <button onClick={() => { setStep(0); setAnswers({}); }} className="mt-6 text-sm text-bone/50 hover:text-bone">להתחיל מחדש</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
