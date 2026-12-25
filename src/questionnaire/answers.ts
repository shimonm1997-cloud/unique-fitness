import { z } from "zod";
import { questions, type Question } from "./questions";

/** מבנה התשובות ובדיקת התקינות שלהן. אותם כללים רצים בטופס (לפני מעבר שאלה) ובשרת (לפני שמירה). */

export const MAX_ANSWER = 5000;

const options = questions.find((q) => q.id === "q7")!.options!;
const text = z
  .string()
  // תו NUL לא נתמך ב-jsonb של Postgres.
  .transform((s) => s.replace(/\u0000/g, "").trim())
  .pipe(z.string().min(2, "נא לכתוב תשובה").max(MAX_ANSWER, `עד ${MAX_ANSWER.toLocaleString("he-IL")} תווים`));
const optionalText = z
  .string()
  .transform((s) => s.replace(/\u0000/g, "").trim())
  .pipe(z.string().max(MAX_ANSWER, `עד ${MAX_ANSWER.toLocaleString("he-IL")} תווים`));

export const answersSchema = z.object({
  q1: text,
  q2: text,
  q3: text,
  q4: text,
  q5: text,
  q6: text,
  q7: z.object({
    choices: z
      .array(z.enum(options.map((o) => o.id) as [string, ...string[]]))
      .min(1, "נא לבחור לפחות אפשרות אחת")
      .max(options.length)
      .transform((c) => options.map((o) => o.id).filter((id) => c.includes(id))),
    note: optionalText,
  }),
  q8: text,
  q9: text,
  q10: text,
});

export type Answers = z.infer<typeof answersSchema>;

export const emptyAnswers: Answers = {
  q1: "", q2: "", q3: "", q4: "", q5: "", q6: "", q7: { choices: [], note: "" }, q8: "", q9: "", q10: "",
};

/** הודעת שגיאה לשאלה אחת, או null אם התשובה תקינה. */
export function answerError(q: Question, answers: Answers): string | null {
  const r = answersSchema.shape[q.id].safeParse(answers[q.id]);
  return r.success ? null : r.error.issues[0].message;
}

export const optionLabel = (id: string) => options.find((o) => o.id === id)?.label ?? id;

/** תצוגה אחידה של תשובה (דשבורד, PDF, Excel). */
export function answerView(q: Question, answers: Answers): { choices: string[]; text: string } {
  const a = answers[q.id];
  return typeof a === "string" ? { choices: [], text: a } : { choices: a.choices.map(optionLabel), text: a.note };
}
