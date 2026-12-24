"use client";
import { useState } from "react";
import { quizQuestions, recommend, resolveRecommended, type QuizAnswers } from "@/lib/quiz";
import { visiblePlans } from "@/catalog/select";
import { formatILS } from "@/catalog/pricing";
import type { Audience } from "@/catalog/types";
import { track } from "@/lib/analytics";
import { useAudience } from "../AudienceProvider";
import { useContent } from "../ContentProvider";
import { SectionHead } from "../ui/SectionHead";
import { PlanButton } from "./PlanButton";

export function Quiz() {
  const { audience, setAudience } = useAudience();
  const { content, price } = useContent();
  const available = visiblePlans(content, audience);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const total = quizQuestions.length;
  const done = step >= total;

  const answer = (key: keyof QuizAnswers, value: string | number) => {
    if (step === 0) track("quiz_start");
    const next = { ...answers, [key]: value } as QuizAnswers;
    setAnswers(next);
    if (key === "audience") setAudience(value as Audience, "quiz");
    track("quiz_answer", { question: key, answer: String(value) });
    if (step + 1 >= total) {
      const r = recommend(next);
      track("quiz_complete", { plan: r.planId });
    }
    setStep(step + 1);
  };

  const rec = done ? recommend(answers) : null;
  const plan = rec ? resolveRecommended(rec.planId, answers, available) : undefined;
  const exact = plan?.id === rec?.planId;
  const altCandidate = rec?.alternativeId ? available.find((p) => p.id === rec.alternativeId) : undefined;
  const alt = altCandidate && altCandidate.id !== plan?.id ? altCandidate : undefined;
  const pp = plan ? price(plan) : null;
  const q = quizQuestions[step];

  return (
    <section id="quiz" className="py-28 md:py-40">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 md:px-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <SectionHead eyebrow="לא בטוחים מה מתאים?" title="5 שאלות. מסלול אחד." sub="עונים בחצי דקה ומקבלים את המסלול שמתאים למטרה, לניסיון ולזמן שלכם." className="mb-0!" />
        <div aria-live="polite">
          <div className="mb-10 flex items-center gap-4">
            <div className="h-px flex-1 bg-bone/15" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(step, total)} aria-label="התקדמות בשאלון">
              <div className="h-px bg-gold transition-all duration-500" style={{ width: `${(Math.min(step, total) / total) * 100}%` }} />
            </div>
            <span className="font-num text-sm text-bone/70" dir="ltr">{String(Math.min(step + 1, total)).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
          </div>

          {!done && q && (
            <div key={q.key} className="animate-rise">
              <h3 className="display text-5xl md:text-6xl">{q.title}</h3>
              <div className="mt-8 grid gap-px border border-bone/10 bg-bone/10 sm:grid-cols-2">
                {q.options.map((o) => (
                  <button key={String(o.value)} onClick={() => answer(q.key, o.value)}
                    className="group flex min-h-20 items-center justify-between bg-coal px-6 py-5 text-start text-lg transition hover:bg-graphite">
                    {o.label}
                    <span aria-hidden="true" className="text-gold opacity-0 transition group-hover:opacity-100">←</span>
                  </button>
                ))}
              </div>
              {step > 0 && <button onClick={() => setStep(step - 1)} className="mt-6 text-sm text-bone/65 hover:text-bone">→ חזרה לשאלה הקודמת</button>}
            </div>
          )}

          {done && plan && rec && pp && (
            <div className="animate-rise">
              <p className="text-sm text-gold">המסלול שמתאים לך</p>
              <h3 className="display mt-4 text-6xl md:text-7xl">{plan.name}</h3>
              {exact && <p className="mt-6 max-w-lg text-lg font-light leading-relaxed text-bone/80">{rec.reason}</p>}
              <p className="mt-6 text-lg">
                באתר: <b className="text-gold-hi">{formatILS(pp.siteMonthly)}</b>{plan.billing !== "one-time" && " לחודש"}{plan.billing === "commitment" && ` · ${formatILS(pp.siteTotal)} לתקופה`}
                {pp.hasDiscount && <span className="text-bone/65"> (במקום <s>{formatILS(plan.storeMonthly)}</s>)</span>}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <PlanButton plan={plan} size="lg" place="quiz" label={`להצטרפות: ${plan.shortName}`} />
                {alt && <PlanButton plan={alt} size="lg" variant="ghost" place="quiz_alt" label={`או: ${alt.name}`} />}
              </div>
              <button onClick={() => { setStep(0); setAnswers({}); }} className="mt-6 text-sm text-bone/65 hover:text-bone">להתחיל מחדש</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
