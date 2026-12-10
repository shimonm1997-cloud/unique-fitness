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
import { Icon } from "../ui/Icon";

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
    <section id="quiz" className="py-24 md:py-32">
      <div className="mx-auto max-w-3xl px-5">
        <SectionHead eyebrow="לא בטוחים מה מתאים?" title="5 שאלות. מסלול אחד שמתאים בדיוק לך." />
        <div className="rounded-3xl border border-white/10 bg-coal p-6 md:p-10" aria-live="polite">
          <div className="mb-8 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(step, total)} aria-label="התקדמות בשאלון">
              <div className="h-full bg-gold-grad transition-all duration-500" style={{ width: `${(Math.min(step, total) / total) * 100}%` }} />
            </div>
            <span className="text-sm text-mute" dir="ltr">{Math.min(step + 1, total)}/{total}</span>
          </div>

          {!done && q && (
            <div key={q.key} className="animate-rise">
              <h3 className="text-2xl font-black md:text-3xl">{q.title}</h3>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {q.options.map((o) => (
                  <button key={String(o.value)} onClick={() => answer(q.key, o.value)}
                    className="group flex min-h-16 items-center justify-between rounded-2xl border border-white/10 bg-ink px-5 py-4 text-start text-lg font-semibold transition hover:border-gold hover:bg-gold/5">
                    {o.label}
                    <Icon name="arrow" className="size-5 text-gold opacity-0 transition group-hover:opacity-100" />
                  </button>
                ))}
              </div>
              {step > 0 && <button onClick={() => setStep(step - 1)} className="mt-6 text-sm text-mute hover:text-bone">חזרה לשאלה הקודמת</button>}
            </div>
          )}

          {done && plan && rec && (
            <div className="animate-rise text-center">
              <p className="text-sm font-semibold tracking-[.2em] text-gold">המסלול שמתאים לך</p>
              <h3 className="mt-3 text-3xl font-black md:text-4xl">{plan.name}</h3>
              <p className="mx-auto mt-4 max-w-lg text-bone/80">{rec.reason}</p>
              <p className="mt-5 text-lg">
                באתר: <b className="text-gold-hi">{formatILS(priceFor(plan).siteMonthly)}</b>{plan.billing !== "one-time" && " לחודש"}{plan.billing === "commitment" && ` · ${formatILS(priceFor(plan).siteTotal)} מראש בתשלומים`}
                {priceFor(plan).hasDiscount && <span className="text-mute"> (במקום <s>{formatILS(plan.storeMonthly)}</s>)</span>}
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Button href={buyHref(plan)} size="lg" cta={`quiz_buy_${plan.id}`}>להצטרפות ל{plan.shortName}</Button>
                {alt && <Button href={buyHref(alt)} size="lg" variant="ghost" cta={`quiz_alt_${alt.id}`}>או: {alt.name}</Button>}
              </div>
              <button onClick={() => { setStep(0); setAnswers({}); }} className="mt-6 text-sm text-mute hover:text-bone">להתחיל מחדש</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
