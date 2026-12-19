/**
 * מפת התחנות והתרגילים של סטודיו Unique Fitness.
 * מקור אמת יחיד לכלי בניית התוכניות ולבדיקות האיכות האוטומטיות.
 * מסמך קריא לאישור: docs/training/station-map.md
 */

export type Pattern = "squat" | "hinge" | "push" | "pull" | "core" | "isolation";

/** אזורים לחישוב עומס מקומי מצטבר בין תחנות סמוכות. */
export type Region =
  | "quads" | "glutes" | "hams" | "adductors" | "erectors"
  | "lats" | "upperBack" | "chest" | "delts" | "biceps" | "triceps"
  | "core" | "grip" | "calves";

/** 0 = לא מעורב · 1 = משני · 2 = משמעותי · 3 = מטרת התרגיל / עומס גבוה. */
export type LocalLoad = Partial<Record<Region, 1 | 2 | 3>>;

export type Exercise = {
  id: string;
  name: string;
  /** תת-אזור בתחנה צמודה (5, 9). */
  zone?: "A" | "B";
  pattern: Pattern;
  /** דרישה מערכתית/עצבית 1–5. */
  systemic: 1 | 2 | 3 | 4 | 5;
  local: LocalLoad;
  /** חד-צדדי: מבוצע בפורמט ימין 40 / שמאל 40 / מנוחה 60. */
  unilateral?: boolean;
  /** מצב השריר המרכזי בנקודת הקושי: מוארך / אמצעי / מקוצר. */
  hardestAt?: "lengthened" | "mid" | "shortened";
  /** דורש אישור יכולת מכשיר לפני שימוש בתוכנית. */
  unconfirmed?: boolean;
  notes?: string;
};

export type Station = {
  number: number;
  name: string;
  zones?: { A: string; B: string };
  exercises: Exercise[];
};

/** פורמט הזמן של הסטודיו. */
export const FORMAT = {
  stations: 10,
  minutesPerStation: 5.5,
  workSec: 40,
  restSec: 60,
  /** 3 סטים = 300 שנ׳ + 30 שנ׳ מעבר. */
  setsOptions: [2, 3] as const,
} as const;

export const STATIONS: Station[] = [
  {
    number: 1,
    name: "פולי עליון וחתירה",
    exercises: [
      { id: "s1-pulldown-wide", name: "משיכה בפולי עליון אחיזה רחבה", pattern: "pull", systemic: 2, local: { lats: 3, upperBack: 2, biceps: 1, grip: 1 }, hardestAt: "mid" },
      { id: "s1-pulldown-close", name: "משיכה בפולי עליון אחיזה צרה", pattern: "pull", systemic: 2, local: { lats: 3, biceps: 2, grip: 1 }, hardestAt: "lengthened", notes: "טווח ארוך יותר בכתף, מתיחה גבוהה ללטיסימוס למעלה" },
      { id: "s1-pulldown-single", name: "משיכה בפולי עליון ביד אחת", pattern: "pull", systemic: 1, local: { lats: 3, biceps: 1, core: 1 }, unilateral: true, hardestAt: "lengthened", notes: "ידית יחידה, ישיבה מעט באלכסון" },
      { id: "s1-row-close", name: "חתירה בפולי אחיזה צרה", pattern: "pull", systemic: 2, local: { upperBack: 2, lats: 2, biceps: 2, erectors: 1, grip: 1 }, hardestAt: "shortened" },
      { id: "s1-row-wide", name: "חתירה בפולי אחיזה רחבה, מרפקים החוצה", pattern: "pull", systemic: 2, local: { upperBack: 3, delts: 2, biceps: 1, erectors: 1 }, hardestAt: "shortened", notes: "דגש גב עליון ודלתא אחורית" },
      { id: "s1-row-single", name: "חתירה בפולי ביד אחת", pattern: "pull", systemic: 1, local: { lats: 3, upperBack: 2, core: 1 }, unilateral: true, hardestAt: "shortened" },
    ],
  },
  {
    number: 2,
    name: "כלוב משולב",
    exercises: [
      { id: "s2-pullup", name: "מתח", pattern: "pull", systemic: 3, local: { lats: 3, biceps: 2, grip: 2, core: 1 }, hardestAt: "lengthened", notes: "למי שלא מסוגל: שליליות או חתירה אוסטרלית" },
      { id: "s2-inverted-row", name: "חתירה אוסטרלית על מוט/סמיט", pattern: "pull", systemic: 2, local: { upperBack: 3, lats: 2, biceps: 2, core: 1 }, hardestAt: "shortened", notes: "גובה המוט קובע את הקושי, נוח מאוד לקבוצה" },
      { id: "s2-smith-squat", name: "סקוואט בסמיט", pattern: "squat", systemic: 4, local: { quads: 3, glutes: 2, adductors: 1, erectors: 1 }, hardestAt: "lengthened" },
      { id: "s2-box-squat", name: "סקוואט לבוקס בסמיט", pattern: "squat", systemic: 3, local: { quads: 2, glutes: 2, erectors: 1 }, notes: "עומק קבוע, טוב ללימוד ולשליטה" },
      { id: "s2-bb-squat", name: "סקוואט אחורי במוט חופשי", pattern: "squat", systemic: 5, local: { quads: 3, glutes: 2, erectors: 3, core: 2 }, notes: "דרישה מערכתית גבוהה, רק כשהשכנות מאפשרת" },
      { id: "s2-smith-bss", name: "סקוואט בולגרי בסמיט, רגל אחורית על בוקס", pattern: "squat", systemic: 3, local: { quads: 3, glutes: 3, adductors: 2 }, unilateral: true, hardestAt: "lengthened" },
      { id: "s2-smith-stepup", name: "עלייה לבוקס בסמיט", pattern: "squat", systemic: 3, local: { quads: 2, glutes: 3 }, unilateral: true },
      { id: "s2-bb-rdl", name: "דדליפט רומני במוט חופשי", pattern: "hinge", systemic: 4, local: { hams: 3, glutes: 2, erectors: 3, grip: 3 }, hardestAt: "lengthened" },
      { id: "s2-smith-rdl", name: "דדליפט רומני בסמיט", pattern: "hinge", systemic: 3, local: { hams: 3, glutes: 2, erectors: 2, grip: 2 }, hardestAt: "lengthened", notes: "מסלול קבוע, פחות דרישת ייצוב" },
      { id: "s2-smith-press-seated", name: "לחיצת כתפיים בסמיט בישיבה על בוקס", pattern: "push", systemic: 3, local: { delts: 3, triceps: 2, upperBack: 1 } },
      { id: "s2-bb-ohp", name: "לחיצת כתפיים בעמידה במוט חופשי", pattern: "push", systemic: 4, local: { delts: 3, triceps: 2, core: 2, erectors: 1 } },
      { id: "s2-floor-press", name: "לחיצת רצפה במוט על תמיכות נמוכות", pattern: "push", systemic: 3, local: { chest: 2, triceps: 3, delts: 1 }, hardestAt: "shortened", notes: "טווח מקוצר, ידידותי לכתף, דגש יד אחורית" },
      { id: "s2-bar-pushup", name: "שכיבות סמיכה על מוט בגובה מתכוונן", pattern: "push", systemic: 2, local: { chest: 3, triceps: 2, delts: 1, core: 2 }, hardestAt: "lengthened", notes: "גובה המוט קובע את הקושי" },
      { id: "s2-smith-calf", name: "הרמות עקבים בסמיט על צלחת", pattern: "isolation", systemic: 1, local: { calves: 3 } },
      { id: "s2-smith-shrug", name: "הרמות כתפיים בסמיט", pattern: "isolation", systemic: 1, local: { upperBack: 2, grip: 2 } },
    ],
  },
  {
    number: 3,
    name: "מכונת V-Squat",
    exercises: [
      { id: "s3-vsquat", name: "V-Squat", pattern: "squat", systemic: 4, local: { quads: 3, glutes: 2, adductors: 1 }, hardestAt: "lengthened", notes: "גב נתמך, עומס נמוך על זוקפים לעומת סקוואט חופשי" },
      { id: "s3-vsquat-quad", name: "V-Squat עמידה צרה ונמוכה", pattern: "squat", systemic: 4, local: { quads: 3, glutes: 1 }, hardestAt: "lengthened", notes: "יותר כפיפת ברך, דגש ארבע ראשי" },
      { id: "s3-vsquat-reverse", name: "V-Squat הפוך (פנים למשענת)", pattern: "squat", systemic: 3, local: { glutes: 3, quads: 2, hams: 1, erectors: 1 }, hardestAt: "lengthened", notes: "יותר כפיפת ירך, דגש עכוז" },
      { id: "s3-vsquat-single", name: "V-Squat רגל אחת", pattern: "squat", systemic: 3, local: { quads: 3, glutes: 2 }, unilateral: true },
      { id: "s3-good-morning", name: "גוד מורנינג במכונה", pattern: "hinge", systemic: 3, local: { hams: 3, glutes: 2, erectors: 3 }, hardestAt: "lengthened" },
      { id: "s3-calf", name: "הרמות עקבים במכונת V-Squat", pattern: "isolation", systemic: 1, local: { calves: 3 }, hardestAt: "lengthened" },
    ],
  },
  {
    number: 4,
    name: "מכונת פשיטת ירך",
    exercises: [
      { id: "s4-hip-ext", name: "פשיטת ירך במכונה", pattern: "hinge", systemic: 1, local: { glutes: 3, hams: 1 }, unilateral: true, notes: "פשיטת ירך מבודדת, רגל-רגל, כמעט ללא זוקפים" },
    ],
  },
  {
    number: 5,
    name: "תחנה צמודה: ספסל ומשקולות / פולי",
    zones: { A: "ספסל מתכוונן + משקולות 1–25 ק״ג", B: "פולי מתכוונן" },
    exercises: [
      { id: "s5-incline-db-press", zone: "A", name: "לחיצת חזה בשיפוע חיובי עם משקולות", pattern: "push", systemic: 3, local: { chest: 3, delts: 2, triceps: 2 }, hardestAt: "lengthened" },
      { id: "s5-flat-db-press", zone: "A", name: "לחיצת חזה בספסל מאוזן עם משקולות", pattern: "push", systemic: 3, local: { chest: 3, triceps: 2, delts: 1 }, hardestAt: "lengthened" },
      { id: "s5-seated-db-ohp", zone: "A", name: "לחיצת כתפיים בישיבה עם משקולות", pattern: "push", systemic: 3, local: { delts: 3, triceps: 2 } },
      { id: "s5-db-row", zone: "A", name: "חתירה ביד אחת עם משקולת, תמיכה על ספסל", pattern: "pull", systemic: 2, local: { lats: 3, upperBack: 2, biceps: 1, grip: 2 }, unilateral: true, hardestAt: "shortened" },
      { id: "s5-chest-supported-row", zone: "A", name: "חתירה בשכיבה על ספסל משופע", pattern: "pull", systemic: 2, local: { upperBack: 3, lats: 2, biceps: 1 }, hardestAt: "shortened", notes: "אפס עומס על זוקפים" },
      { id: "s5-db-fly", zone: "A", name: "פרפר עם משקולות בשיפוע", pattern: "isolation", systemic: 1, local: { chest: 3 }, hardestAt: "lengthened" },
      { id: "s5-db-pullover", zone: "A", name: "פול-אובר עם משקולת", pattern: "isolation", systemic: 1, local: { lats: 2, chest: 2 }, hardestAt: "lengthened" },
      { id: "s5-db-bss", zone: "A", name: "סקוואט בולגרי עם משקולות, רגל על ספסל", pattern: "squat", systemic: 3, local: { quads: 3, glutes: 3, grip: 2 }, unilateral: true, hardestAt: "lengthened", notes: "מוגבל ל-2×25 ק״ג" },
      { id: "s5-db-rdl", zone: "A", name: "דדליפט רומני עם משקולות", pattern: "hinge", systemic: 2, local: { hams: 3, glutes: 2, erectors: 2, grip: 2 }, hardestAt: "lengthened" },
      { id: "s5-db-sl-rdl", zone: "A", name: "דדליפט רומני רגל אחת עם משקולת", pattern: "hinge", systemic: 2, local: { hams: 3, glutes: 3, core: 1 }, unilateral: true, hardestAt: "lengthened" },
      { id: "s5-db-lateral", zone: "A", name: "הרחקה לצדדים עם משקולות", pattern: "isolation", systemic: 1, local: { delts: 3 } },
      { id: "s5-db-rear-delt", zone: "A", name: "דלתא אחורית בשכיבה על ספסל משופע", pattern: "isolation", systemic: 1, local: { delts: 2, upperBack: 2 } },
      { id: "s5-incline-curl", zone: "A", name: "כפיפת מרפקים בישיבה על ספסל משופע", pattern: "isolation", systemic: 1, local: { biceps: 3 }, hardestAt: "lengthened" },
      { id: "s5-db-oh-tri", zone: "A", name: "פשיטת מרפקים מעל הראש עם משקולת", pattern: "isolation", systemic: 1, local: { triceps: 3 }, hardestAt: "lengthened" },
      { id: "s5-cable", zone: "B", name: "כל תרגיל פולי מרשימת תחנה 6", pattern: "isolation", systemic: 1, local: {}, notes: "אזור ב׳ זהה בציוד לתחנה 6. בתוכנית אחת לא משתמשים בשניהם לאותה תבנית" },
    ],
  },
  {
    number: 6,
    name: "פולי מתכוונן",
    exercises: [
      { id: "s6-pull-through", name: "פול-תרו בפולי נמוך עם חבל", pattern: "hinge", systemic: 2, local: { glutes: 2, hams: 2, erectors: 1 }, hardestAt: "lengthened", notes: "ציר ירך בעומס מערכתי נמוך" },
      { id: "s6-kneel-pulldown", name: "משיכה ביד אחת בכריעה חצי, פולי גבוה", pattern: "pull", systemic: 1, local: { lats: 3, core: 1 }, unilateral: true, hardestAt: "lengthened" },
      { id: "s6-standing-row", name: "חתירה ביד אחת בעמידה, פולי בגובה החזה", pattern: "pull", systemic: 2, local: { lats: 2, upperBack: 2, core: 2 }, unilateral: true },
      { id: "s6-cable-press", name: "לחיצת חזה ביד אחת בעמידה מפוסקת", pattern: "push", systemic: 2, local: { chest: 2, delts: 1, triceps: 1, core: 2 }, unilateral: true, notes: "גם אנטי-רוטציה" },
      { id: "s6-cable-fly", name: "פרפר ביד אחת בפולי (גבוה↘נמוך / נמוך↗גבוה)", pattern: "isolation", systemic: 1, local: { chest: 3 }, unilateral: true },
      { id: "s6-cable-lateral", name: "הרחקה לצד בפולי נמוך", pattern: "isolation", systemic: 1, local: { delts: 3 }, unilateral: true, hardestAt: "lengthened", notes: "התנגדות בתחתית הטווח, משלים להרחקה עם משקולות" },
      { id: "s6-cable-y-raise", name: "Y-Raise ביד אחת", pattern: "isolation", systemic: 1, local: { delts: 2, upperBack: 2 }, unilateral: true },
      { id: "s6-face-pull", name: "פייס-פול", pattern: "pull", systemic: 1, local: { upperBack: 2, delts: 2 }, notes: "עם חבל" },
      { id: "s6-cable-curl", name: "כפיפת מרפקים בפולי נמוך", pattern: "isolation", systemic: 1, local: { biceps: 3 } },
      { id: "s6-oh-tri", name: "פשיטת מרפקים מעל הראש בפולי", pattern: "isolation", systemic: 1, local: { triceps: 3 }, hardestAt: "lengthened" },
      { id: "s6-pushdown", name: "פשיטת מרפקים בפולי עליון", pattern: "isolation", systemic: 1, local: { triceps: 3 }, hardestAt: "shortened" },
      { id: "s6-pallof", name: "פאלוף פרס", pattern: "core", systemic: 1, local: { core: 3 } },
      { id: "s6-woodchop", name: "חוטב עצים בפולי", pattern: "core", systemic: 1, local: { core: 3 } },
      { id: "s6-cable-crunch", name: "כפיפות בטן בכריעה בפולי", pattern: "core", systemic: 1, local: { core: 3 }, notes: "עם חבל" },
    ],
  },
  {
    number: 7,
    name: "מכונת Hip Thrust",
    exercises: [
      { id: "s7-hip-thrust", name: "היפ טראסט במכונה", pattern: "hinge", systemic: 2, local: { glutes: 3, hams: 1, quads: 1 }, hardestAt: "shortened", notes: "מערכת משקולות. עומס נמוך על זוקפים" },
      { id: "s7-hip-thrust-single", name: "היפ טראסט רגל אחת במכונה", pattern: "hinge", systemic: 2, local: { glutes: 3, hams: 1 }, unilateral: true, hardestAt: "shortened" },
    ],
  },
  {
    number: 8,
    name: "ספסל בטן",
    exercises: [
      { id: "s8-decline-crunch", name: "כפיפות בטן בשיפוע שלילי (אפשר עם משקולת)", pattern: "core", systemic: 1, local: { core: 3 } },
      { id: "s8-reverse-crunch", name: "כפיפות בטן הפוכות", pattern: "core", systemic: 1, local: { core: 3 } },
      { id: "s8-decline-situp", name: "כפיפות גו מלאות בשיפוע שלילי", pattern: "core", systemic: 1, local: { core: 3 } },
      { id: "s8-hollow", name: "החזקת Hollow / Dead Bug על ספסל מאוזן", pattern: "core", systemic: 1, local: { core: 2 } },
    ],
  },
  {
    number: 9,
    name: "תחנה צמודה: ספסל רומי / מקבילים",
    zones: { A: "ספסל רומי לפשיטות גו", B: "מקבילים לכפיפות בטן" },
    exercises: [
      { id: "s9-back-ext-hip", zone: "A", name: "פשיטת גו בספסל רומי, דגש ירך/עכוז", pattern: "hinge", systemic: 2, local: { glutes: 3, hams: 2, erectors: 1 }, hardestAt: "shortened", notes: "גב עליון מעוגל מעט, תנועה מהירך" },
      { id: "s9-back-ext-spinal", name: "פשיטת גו בספסל רומי, דגש זוקפים", pattern: "hinge", systemic: 2, local: { erectors: 3, glutes: 1 } },
      { id: "s9-knee-raise", zone: "B", name: "הרמות ברכיים במקבילים", pattern: "core", systemic: 1, local: { core: 3 } },
      { id: "s9-leg-raise", zone: "B", name: "הרמות רגליים ישרות במקבילים", pattern: "core", systemic: 1, local: { core: 3 } },
      { id: "s9-dips", zone: "B", name: "מקבילים (דיפס)", pattern: "push", systemic: 3, local: { chest: 3, triceps: 3, delts: 2 }, notes: "מי שלא מסוגל: שליליות 4–5 שנ׳ או טווח חלקי" },
    ],
  },
  {
    number: 10,
    name: "מכונה משולבת: מקרבים / מרחיקים",
    exercises: [
      { id: "s10-adduction", name: "מקרבים במכונה", pattern: "isolation", systemic: 1, local: { adductors: 3 }, hardestAt: "lengthened", notes: "המקרב הגדול שותף גם לפשיטת ירך" },
      { id: "s10-abduction", name: "מרחיקים במכונה", pattern: "isolation", systemic: 1, local: { glutes: 2 }, notes: "גלוטאוס מדיוס, מבודד" },
    ],
  },
];

/** התחנה הבאה במעגל: 10 → 1. */
export const nextStation = (n: number) => (n % FORMAT.stations) + 1;
