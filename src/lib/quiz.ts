import type { Audience } from "@/catalog/types";

export type QuizAnswers = {
  audience?: Audience;
  goal?: "lose" | "strength" | "habit" | "max";
  experience?: "none" | "some" | "regular";
  frequency?: 1 | 2 | 3 | 4;
  priority?: "try" | "value" | "coaching" | "flexible";
};

export type QuizQuestion = {
  key: keyof QuizAnswers;
  title: string;
  options: { value: string | number; label: string; hint?: string }[];
};

export const quizQuestions: QuizQuestion[] = [
  {
    key: "audience",
    title: "לאיזה מתחם?",
    options: [
      { value: "men", label: "מתחם הגברים" },
      { value: "women", label: "מתחם הנשים" },
    ],
  },
  {
    key: "goal",
    title: "מה המטרה המרכזית שלך?",
    options: [
      { value: "lose", label: "לרדת במשקל ולהוריד בטן" },
      { value: "strength", label: "להתחזק ולבנות שריר" },
      { value: "habit", label: "להתמיד ולהרגיש טוב" },
      { value: "max", label: "תוצאה מקסימלית, עם מעטפת מלאה" },
    ],
  },
  {
    key: "experience",
    title: "מה הניסיון שלך באימוני כוח?",
    options: [
      { value: "none", label: "מתחיל/ה מאפס" },
      { value: "some", label: "התאמנתי לפעמים, לא בעקביות" },
      { value: "regular", label: "מתאמן/ת באופן קבוע" },
    ],
  },
  {
    key: "frequency",
    title: "כמה פעמים בשבוע מתאים לך להגיע?",
    options: [
      { value: 1, label: "פעם בשבוע" },
      { value: 2, label: "פעמיים בשבוע" },
      { value: 3, label: "3 פעמים בשבוע" },
      { value: 4, label: "4 פעמים בשבוע" },
    ],
  },
  {
    key: "priority",
    title: "מה הכי חשוב לך עכשיו?",
    options: [
      { value: "try", label: "להכיר קודם, בלי התחייבות" },
      { value: "value", label: "המחיר הכי משתלם לטווח ארוך" },
      { value: "coaching", label: "ליווי צמוד, כולל תזונה" },
      { value: "flexible", label: "גמישות – חודש בחודשו" },
    ],
  },
];

export type Recommendation = { planId: string; reason: string; alternativeId?: string };

export function recommend(a: QuizAnswers): Recommendation {
  if (a.frequency === 4 || a.priority === "coaching" || (a.goal === "max" && a.experience === "regular")) {
    return {
      planId: "vip",
      reason: "רצית ליווי צמוד ותדירות גבוהה – ה-VIP נותן עד 4 אימונים בשבוע, מעקב תזונה עם AI והמלצות שבועיות למשקלי עבודה.",
      alternativeId: "commit-12",
    };
  }
  if (a.priority === "try") {
    return {
      planId: "trial-month",
      reason: "רצית להכיר לפני שמתחייבים – חודש היכרות נותן חודש שלם של עד 3 אימונים בשבוע, בלי התחייבות.",
      alternativeId: a.frequency === 3 ? "group-3" : a.frequency === 2 ? "group-2" : "group-1",
    };
  }
  if (a.frequency === 1) {
    return { planId: "group-1", reason: "אימון אחד מתוכנן בשבוע, בהדרכה מלאה ובמעקב אישי – בסיס טוב להתחיל ממנו.", alternativeId: "group-2" };
  }
  if (a.frequency === 2) {
    return { planId: "group-2", reason: "פעמיים בשבוע עם תוכנית ומעקב אישי – מספיק כדי לראות התקדמות אמיתית לאורך זמן.", alternativeId: "commit-6" };
  }
  // 3 בשבוע
  if (a.priority === "value") {
    return { planId: "commit-12", reason: "3 אימונים בשבוע במחיר החודשי הנמוך ביותר. מנוי שנתי בונה את ההתמדה שהיא הבסיס לכל תוצאה.", alternativeId: "commit-6" };
  }
  if (a.priority === "flexible") {
    return { planId: "group-3", reason: "עד 3 אימונים בשבוע, חודש בחודשו – בלי התחייבות לתקופה.", alternativeId: "commit-6" };
  }
  return {
    planId: a.experience === "none" ? "trial-month" : "commit-6",
    reason:
      a.experience === "none"
        ? "מתחילים מאפס? חודש היכרות של עד 3 אימונים בשבוע הוא הדרך הכי נכונה להתחיל."
        : "3 אימונים בשבוע במחיר משתלם, עם התחייבות קצרה של חצי שנה.",
    alternativeId: "group-3",
  };
}

/**
 * ההמלצה מנוסחת לפי מזהי ברירת המחדל. אם המסלול הושבת או שונה בממשק הניהול,
 * בוחרים את המסלול הפעיל הקרוב ביותר לתדירות שנבחרה – ולא ממליצים על מסלול שלא קיים.
 */
export function resolveRecommended<P extends { id: string; sessionsPerWeek: number; family: string }>(
  planId: string,
  answers: QuizAnswers,
  available: P[],
): P | undefined {
  const exact = available.find((p) => p.id === planId);
  if (exact) return exact;
  const want = answers.frequency ?? 3;
  const pool = available.filter((p) => p.family !== "trial");
  return [...(pool.length ? pool : available)].sort((a, b) => Math.abs(a.sessionsPerWeek - want) - Math.abs(b.sessionsPerWeek - want))[0];
}
