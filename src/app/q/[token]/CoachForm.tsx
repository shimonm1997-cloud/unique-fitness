"use client";
import { useEffect, useRef, useState } from "react";
import { intro, outro, questions, type Question, type QuestionId } from "@/questionnaire/questions";
import { answerError, answerView, emptyAnswers, MAX_ANSWER, type Answers } from "@/questionnaire/answers";
import { LongArrow } from "@/components/ui/Button";
import { ThankYou } from "./ThankYou";

type Props = { token: string; questionnaireId: string; fullName: string; today: string; previous: Answers | null };

const LAST = questions.length + 1; // 0 = פתיחה, 1..10 = שאלות, 11 = סיכום ושליחה

const primary =
  "group inline-flex min-h-14 items-center justify-center gap-4 bg-gold px-8 text-lg font-bold text-ink transition-colors duration-300 hover:bg-gold-hi disabled:cursor-wait disabled:opacity-60";

export function CoachForm({ token, questionnaireId, fullName, today, previous }: Props) {
  const draftKey = `uf_questionnaire_${questionnaireId}`;
  const [answers, setAnswers] = useState<Answers>(previous ?? emptyAnswers);
  const [step, setStep] = useState(0);
  const [resumeStep, setResumeStep] = useState(0);
  const [fromReview, setFromReview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<"editing" | "sending" | "done">("editing");
  const heading = useRef<HTMLHeadingElement>(null);
  const loaded = useRef(false);

  // טיוטה במכשיר: תשובות ארוכות לא הולכות לאיבוד אם הדפדפן נסגר.
  useEffect(() => {
    try {
      const draft = JSON.parse(localStorage.getItem(draftKey) ?? "null");
      if (draft?.answers) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration from localStorage
        setAnswers((a) => ({ ...a, ...draft.answers, q7: { ...a.q7, ...draft.answers.q7 } }));
        setResumeStep(Math.min(Math.max(Number(draft.step) || 0, 0), LAST));
      }
    } catch {
      // אין גישה לאחסון או טיוטה פגומה – ממשיכים בלי טיוטה.
    }
    loaded.current = true;
    fetch(`/api/questionnaire/${token}/open`, { method: "POST", keepalive: true }).catch(() => {});
  }, [draftKey, token]);

  function save(nextAnswers: Answers, nextStep: number) {
    if (!loaded.current) return;
    try {
      localStorage.setItem(draftKey, JSON.stringify({ answers: nextAnswers, step: nextStep }));
    } catch {
      // אחסון חסום או מלא – הטופס עצמו ממשיך לעבוד.
    }
  }

  function change<K extends QuestionId>(id: K, value: Answers[K]) {
    const next = { ...answers, [id]: value };
    setAnswers(next);
    save(next, step);
    if (error) setError(null);
  }

  function go(to: number) {
    setError(null);
    setStep(to);
    save(answers, to);
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }

  function next() {
    const q = questions[step - 1];
    const e = q && answerError(q, answers);
    if (e) {
      setError(e);
      document.getElementById(`${q.id}-input`)?.focus();
      return;
    }
    if (fromReview) {
      setFromReview(false);
      go(LAST);
    } else go(step + 1);
  }

  function edit(i: number) {
    setFromReview(true);
    go(i + 1);
  }

  async function submit() {
    const missing = questions.findIndex((q) => answerError(q, answers));
    if (missing >= 0) {
      edit(missing);
      setError(answerError(questions[missing], answers));
      return;
    }
    setState("sending");
    setError(null);
    try {
      const res = await fetch(`/api/questionnaire/${token}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers),
      });
      // 409: השליחה הקודמת כבר נשמרה (למשל כשהתשובה אליה אבדה בדרך).
      if (res.ok || res.status === 409) {
        try {
          localStorage.removeItem(draftKey);
        } catch {}
        window.scrollTo({ top: 0, behavior: "instant" });
        setState("done");
        return;
      }
      const data = await res.json().catch(() => null);
      setError(data?.error ?? "השליחה נכשלה. נסו שוב.");
    } catch {
      setError("אין חיבור לאינטרנט. התשובות שמורות במכשיר, אפשר לנסות שוב.");
    }
    setState("editing");
  }

  if (state === "done") return <ThankYou />;

  if (step === 0) {
    return (
      <section className="my-auto py-10">
        <h1 ref={heading} tabIndex={-1} className="display animate-rise text-[clamp(3.4rem,14vw,6.5rem)] text-white outline-none">{intro.title}</h1>
        <p className="mt-4 animate-rise text-xl font-medium text-gold-hi [animation-delay:.1s] md:text-2xl">{intro.subtitle}</p>
        <div className="mt-8 max-w-xl animate-rise space-y-4 text-lg leading-relaxed text-bone/90 [animation-delay:.2s]">
          {intro.paragraphs.map((p) => <p key={p}>{p}</p>)}
        </div>
        <dl className="mt-9 grid max-w-xl animate-rise gap-px border border-line bg-line [animation-delay:.3s] sm:grid-cols-2">
          <div className="bg-coal px-5 py-4">
            <dt className="text-sm text-mute">שם מלא</dt>
            <dd className="mt-1 text-lg font-bold">{fullName}</dd>
          </div>
          <div className="bg-coal px-5 py-4">
            <dt className="text-sm text-mute">תאריך מילוי</dt>
            <dd className="mt-1 text-lg font-bold tabular-nums">{today}</dd>
          </div>
        </dl>
        <div className="mt-9 flex animate-rise flex-col gap-4 [animation-delay:.4s] sm:flex-row sm:items-center">
          <button type="button" className={primary} onClick={() => go(resumeStep || 1)}>
            {resumeStep > 0 ? "המשך מילוי השאלון" : "מתחילים"}
            <LongArrow className="w-7 transition-transform duration-300 group-hover:-translate-x-1.5" />
          </button>
          <p className="text-sm text-mute">10 שאלות. התשובות נשמרות במכשיר הזה עד השליחה.</p>
        </div>
      </section>
    );
  }

  if (step === LAST) {
    return (
      <section className="py-8 md:py-12">
        <Progress value={questions.length} />
        <h2 ref={heading} tabIndex={-1} className="display mt-10 text-5xl text-white outline-none md:text-6xl">רגע לפני השליחה</h2>
        <p className="mt-4 text-lg text-bone/85">אפשר לעבור על התשובות ולתקן.</p>
        <ol className="mt-8 divide-y divide-line border-y border-line">
          {questions.map((q, i) => {
            const v = answerView(q, answers);
            const bad = answerError(q, answers);
            return (
              <li key={q.id} className="flex items-start gap-4 py-4">
                <span className="w-7 shrink-0 pt-0.5 font-num text-lg text-gold-hi">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold">{q.title}</h3>
                  {bad ? (
                    <p className="mt-1 text-[#ff9b8a]">עדיין לא נענתה</p>
                  ) : (
                    <p className="mt-1 line-clamp-2 break-words text-bone/75">{[v.choices.join(", "), v.text].filter(Boolean).join(" · ")}</p>
                  )}
                </div>
                <button type="button" onClick={() => edit(i)} className="-my-1 min-h-11 shrink-0 px-2 text-gold-hi underline-offset-4 hover:underline" aria-label={`עריכת שאלה ${i + 1}`}>עריכה</button>
              </li>
            );
          })}
        </ol>
        <p className="mt-10 border-r-2 border-gold pr-5 text-xl leading-relaxed text-white">{outro}</p>
        {error && <p role="alert" className="mt-6 border border-[#ff9b8a]/50 bg-[#ff9b8a]/10 px-4 py-3 text-[#ffc2b7]">{error}</p>}
        <button type="button" onClick={submit} disabled={state === "sending"} className={`${primary} mb-10 mt-8 w-full sm:w-auto`}>
          {state === "sending" ? "שולח…" : "שליחת השאלון"}
        </button>
      </section>
    );
  }

  const q = questions[step - 1];
  return (
    <form
      className="flex flex-1 flex-col pt-8 md:pt-12"
      onSubmit={(e) => {
        e.preventDefault();
        next();
      }}
      noValidate
    >
      <Progress value={step} />
      <div key={q.id} className="step-in flex-1 pb-10 pt-8 md:pt-12">
        <div className="flex items-end gap-4">
          <span className="outline-gold font-num text-7xl font-bold leading-[.8] md:text-8xl" aria-hidden="true">{step}</span>
          <h2 ref={heading} tabIndex={-1} className="display text-4xl text-white outline-none md:text-5xl">
            <span className="sr-only">שאלה {step}: </span>
            {q.title}
          </h2>
        </div>
        {q.intro && (
          <div className="mt-7 space-y-3 border-r-2 border-gold bg-gold/10 p-5 leading-relaxed text-bone md:p-6">
            {q.intro.map((p) => <p key={p}>{p}</p>)}
          </div>
        )}
        <QuestionInput q={q} answers={answers} change={change} error={error} />
      </div>
      <div className="sticky bottom-0 z-20 -mx-5 flex items-center gap-3 border-t border-line bg-ink/95 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 backdrop-blur">
        <button type="submit" className={`${primary} flex-1 sm:flex-none`}>
          {fromReview ? "חזרה לסיכום" : step === questions.length ? "לסיכום" : "הבא"}
          <LongArrow className="w-7 transition-transform duration-300 group-hover:-translate-x-1.5" />
        </button>
        {!fromReview && (
          <button type="button" onClick={() => go(step - 1)} className="min-h-14 border border-bone/30 px-6 text-lg transition-colors hover:border-gold hover:text-gold-hi">הקודם</button>
        )}
      </div>
    </form>
  );
}

function Progress({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-4">
      <div role="progressbar" aria-label="התקדמות בשאלון" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={value} className="flex h-1 flex-1 gap-1">
        {questions.map((q, i) => (
          <span key={q.id} className={`flex-1 transition-colors duration-500 ${i < value ? "bg-gold" : "bg-line"}`} />
        ))}
      </div>
      <span className="font-num text-sm tabular-nums text-mute" dir="ltr">{value} / {questions.length}</span>
    </div>
  );
}

const area =
  "field-sizing-content block w-full resize-none border bg-coal px-5 py-4 text-lg leading-relaxed text-white placeholder:text-mute transition-colors focus:border-gold focus:outline-none!";

function QuestionInput({ q, answers, change, error }: { q: Question; answers: Answers; change: <K extends QuestionId>(id: K, v: Answers[K]) => void; error: string | null }) {
  const errorId = `${q.id}-error`;
  const errorLine = error && <p id={errorId} role="alert" className="mt-3 font-medium text-[#ff9b8a]">{error}</p>;
  const border = error ? "border-[#ff9b8a]" : "border-line";

  if (q.options) {
    const v = answers.q7;
    const toggle = (id: string) => change("q7", { ...v, choices: v.choices.includes(id) ? v.choices.filter((c) => c !== id) : [...v.choices, id] });
    return (
      <>
        <fieldset className="mt-7" aria-describedby={error ? errorId : undefined}>
          <legend className="text-xl leading-relaxed text-bone">{q.text}</legend>
          <p className="mt-2 text-mute">אפשר לבחור יותר מאפשרות אחת</p>
          <div className="mt-5 grid gap-3">
            {q.options.map((o, i) => (
              <label key={o.id} className={`flex min-h-15 cursor-pointer items-center gap-4 border bg-coal px-5 py-3 text-lg transition-colors hover:border-gold/60 has-checked:border-gold has-checked:bg-gold/10 has-focus-visible:outline-2 has-focus-visible:outline-gold-hi ${border}`}>
                <input id={i === 0 ? `${q.id}-input` : undefined} type="checkbox" className="peer sr-only" checked={v.choices.includes(o.id)} onChange={() => toggle(o.id)} />
                <span className="flex size-6 shrink-0 items-center justify-center border border-bone/40 text-transparent transition-colors peer-checked:border-gold peer-checked:bg-gold peer-checked:text-ink" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                </span>
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
        {errorLine}
        <label className="mt-7 block">
          <span className="mb-2 block text-bone/85">הרחבה <span className="text-mute">(לא חובה)</span></span>
          <textarea rows={4} maxLength={MAX_ANSWER} value={v.note} onChange={(e) => change("q7", { ...v, note: e.target.value })} className={`${area} min-h-32 border-line`} />
        </label>
      </>
    );
  }

  return (
    <div className="mt-7">
      <label htmlFor={`${q.id}-input`} className="block text-xl leading-relaxed text-bone">{q.text}</label>
      <textarea
        id={`${q.id}-input`}
        rows={8}
        maxLength={MAX_ANSWER}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        placeholder="התשובה שלך"
        value={answers[q.id] as string}
        onChange={(e) => change(q.id, e.target.value)}
        className={`${area} mt-5 min-h-56 ${border}`}
      />
      {errorLine}
    </div>
  );
}
