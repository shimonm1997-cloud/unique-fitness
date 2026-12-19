/**
 * תוכניות האימון. כל שורה מפנה לתרגיל במפת התחנות (stations.ts) לפי id.
 * הבדיקה האוטומטית: src/training/validate.ts · הרצה: npm run training:check
 */

/**
 * straight3: 3 × (40 עבודה + 60 מנוחה).
 * ramp3: 3 סטים עולים. הראשון RIR 4 כסט הכנה, השניים הבאים סטי עבודה.
 * uni2: 2 × (ימין 40 → שמאל 40 → מנוחה 60).
 */
export type SetFormat = "straight3" | "ramp3" | "uni2";

export type ProgramRow = {
  station: number;
  exercise: string;
  format: SetFormat;
  /** יעד חזרות בתוך 40 השניות. */
  reps: string;
  rir: string;
  notes: string;
};

export type Program = { id: string; name: string; focus: string; rows: ProgramRow[] };

export const PROGRAMS: Program[] = [
  {
    id: "A",
    name: "Full Body A",
    focus: "לחיצה ומשיכה אנכיות, רגליים דו-צדדיות, ציר ירך בדגש עכוז",
    rows: [
      { station: 1, exercise: "s1-pulldown-close", format: "straight3", reps: "10–14", rir: "1–2", notes: "אחיזה צרה/ניטרלית. שנייה מלאה במתיחה למעלה בלי להרים כתפיים. דגש על הטווח המוארך של הלטיסימוס" },
      { station: 2, exercise: "s2-smith-press-seated", format: "ramp3", reps: "7–10", rir: "סט 1: 4 · סטים 2–3: 2", notes: "ישיבה על הבוקס בתוך הסמיט. מוט מעט לפני הפנים, ירידה עד הסנטר. הסמיט מוריד דרישת ייצוב ומאפשר עומס בטוח בלי שומר" },
      { station: 3, exercise: "s3-vsquat", format: "ramp3", reps: "7–10", rir: "סט 1: 4 · סטים 2–3: 2", notes: "קצב 3-0-1, ירידה לעומק מלא שנשמר בלי היפוך אגן. התרגיל הכבד ביותר באימון. מי שמתחיל כאן: הסט הראשון קל במיוחד" },
      { station: 4, exercise: "s4-hip-ext", format: "uni2", reps: "10–14 לכל רגל", rir: "1", notes: "החזקה של שנייה בפשיטה מלאה. אגן נעול, בלי קשת בגב התחתון. הסיום בכיווץ מלא משלים את ה-V-Squat שעובד בטווח המוארך" },
      { station: 5, exercise: "s5-incline-db-press", format: "straight3", reps: "8–12", rir: "1–2", notes: "אזור א׳. שיפוע 30°. ירידה עמוקה למתיחה בחזה העליון, מרפקים ב-45°. משקולות עד 25 ק״ג: לחזקים, קצב 3 שנ׳ בירידה" },
      { station: 6, exercise: "s6-standing-row", format: "uni2", reps: "10–12 לכל יד", rir: "1–2", notes: "פולי בגובה החזה, עמידה מפוסקת, הרגל הנגדית קדימה. בלי סיבוב גו: עבודה אנטי-רוטציה כבונוס" },
      { station: 7, exercise: "s7-hip-thrust", format: "straight3", reps: "10–14", rir: "1–2", notes: "סנטר למטה, אגן אחורי בנקודה העליונה, החזקה של שנייה. ברכיים ב-90° בפסגה" },
      { station: 8, exercise: "s8-decline-crunch", format: "straight3", reps: "10–15", rir: "1", notes: "משקולת/צלחת על החזה. עיגול עמוד שדרה, לא משיכה מכופפי הירך: עולים רק עד 45°" },
      { station: 9, exercise: "s9-back-ext-hip", format: "straight3", reps: "12–15", rir: "1–2", notes: "אזור א׳. גב עליון מעוגל, התנועה מהירך בלבד. עומס: משקולת לחזה. מספק מתיחה למשתלבים ולעכוז בתחתית" },
      { station: 10, exercise: "s10-adduction", format: "straight3", reps: "12–15", rir: "1", notes: "טווח פתיחה מלא ומבוקר. המקרב הגדול משתתף גם בפשיטת ירך ומשלים את עבודת הירך" },
    ],
  },
  {
    id: "B",
    name: "Full Body B",
    focus: "לחיצה ומשיכה אופקיות, רגליים חד-צדדיות, ציר ירך בדגש משתלבים",
    rows: [
      { station: 1, exercise: "s1-row-wide", format: "straight3", reps: "10–14", rir: "1–2", notes: "אחיזה רחבה, מרפקים ב-60–70° מהגוף. דגש גב עליון ודלתא אחורית. החזה נשאר גבוה, בלי נדנוד" },
      { station: 2, exercise: "s2-smith-rdl", format: "ramp3", reps: "8–10", rir: "סט 1: 4 · סטים 2–3: 2", notes: "הירך דוחפת לאחור, ברך רכה, ירידה עד מתיחה מקסימלית במשתלבים בלי עיגול גב. גירוי המשתלבים המוארך העיקרי של השבוע" },
      { station: 3, exercise: "s3-vsquat-single", format: "uni2", reps: "8–12 לכל רגל", rir: "2", notes: "רגל במרכז הפלטפורמה. קצב 3-0-1. יציבות המכונה מאפשרת חד-צדדי כבד בלי מגבלת שיווי משקל" },
      { station: 4, exercise: "s4-hip-ext", format: "uni2", reps: "15–20 לכל רגל", rir: "0–1", notes: "פרוטוקול שונה מ-A: עומס קל יותר, חזרות גבוהות, 2 שנ׳ החזקה בפשיטה. מטבולי, משלים לנפח הכבד שקדם" },
      { station: 5, exercise: "s5-flat-db-press", format: "straight3", reps: "8–12", rir: "1–2", notes: "אזור א׳, ספסל מאוזן. ירידה עמוקה, שכמות מקובצות. זווית שונה מ-A (חזה אמצעי ותחתון)" },
      { station: 6, exercise: "s6-kneel-pulldown", format: "uni2", reps: "10–14 לכל יד", rir: "1", notes: "כריעה חצי, פולי גבוה, ידית יחידה. מתיחה מלאה למעלה עם הטיה קלה הצידה. משיכה למותן, לא לחזה" },
      { station: 7, exercise: "s7-hip-thrust-single", format: "uni2", reps: "10–12 לכל רגל", rir: "1–2", notes: "רגל אחת, משקל נמוך יותר מ-A. חושף חוסר איזון בין הצדדים ומגביר את דרישת הגלוטאוס מדיוס" },
      { station: 8, exercise: "s8-reverse-crunch", format: "straight3", reps: "10–15", rir: "1", notes: "שיפוע שלילי, אחיזה מעל הראש. הרמת אגן בגלגול, לא הנפת רגליים. ירידה של 3 שנ׳" },
      { station: 9, exercise: "s9-dips", format: "straight3", reps: "6–12", rir: "1–2", notes: "אזור ב׳. גו מעט קדימה. ירידה עד כתף בגובה המרפק, לא מתחת. מי שלא מסוגל: שליליות 4–5 שנ׳. מתקדמים: משקולת בין הרגליים" },
      { station: 10, exercise: "s10-abduction", format: "straight3", reps: "15–20", rir: "0–1", notes: "גו מעט קדימה להגדלת מעורבות הגלוטאוס. שנייה בפתיחה מלאה" },
    ],
  },
];
