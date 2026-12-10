/**
 * מסלולים ומחירים — מקור: מחירון Unique Fitness 2027 (שקף יחיד) + החלטות בעל העסק.
 * כל שינוי מחיר נעשה כאן בלבד. אין להוסיף מסלול או מחיר שלא אושר על ידי העסק.
 */

/** הנחת רכישה באתר (החלטת בעל העסק: 10% על כל מסלול). */
export const ONLINE_DISCOUNT = 0.1;

/**
 * עיגול מחיר האתר כלפי מטה לשקל שלם (365 → 328.5 → 328). אושר על ידי העסק.
 * החיסכון תמיד ≥ 10%, כך שההצהרה "10% הנחה" נשארת נכונה.
 */
export const ROUND_DOWN_TO_SHEKEL = true;

export type BillingType =
  /** חיוב חודשי מתחדש, ללא התחייבות. ביטול: יחויב גם החודש העוקב. */
  | "monthly"
  /** מנוי לתקופה, תשלום מראש בתשלומים בכרטיס אשראי. */
  | "commitment"
  /** תשלום חד־פעמי (חודש היכרות). */
  | "one-time";

export type PlanFamily = "trial" | "group" | "commitment" | "vip";

export type Plan = {
  id: string;
  family: PlanFamily;
  name: string;
  /** שם קצר לתצוגה בכרטיס/סיכום. */
  shortName: string;
  tagline: string;
  /** מספר אימונים מקסימלי בשבוע. */
  sessionsPerWeek: number;
  /** מחיר במקום (₪ לחודש, או סכום חד־פעמי ב-one-time). */
  storeMonthly: number;
  billing: BillingType;
  /** משך התחייבות בחודשים (commitment בלבד). */
  commitmentMonths?: number;
  /** האם הנחת האתר (10%) חלה על מסלול זה. */
  onlineDiscount: boolean;
  /** מחיר אתר קבוע (גובר על חישוב ההנחה). */
  siteFixedPrice?: number;
  /** מספר תשלומים מקסימלי בכרטיס אשראי (commitment). */
  maxInstallments?: number;
  /**
   * קישור רכישה חיצוני (פריט בחנות Arbox). אם מוגדר — כפתור הרכישה מוביל אליו דרך /go/<id>.
   * TODO(arbox): להדביק קישורי פריטים מהחנות ב-Arbox, במחירי האתר.
   */
  checkoutUrl?: string;
  features: string[];
  /** סימון "הכי משתלם" וכדומה — רק על בסיס נתוני המחירון. */
  badge?: string;
  /** האם המסלול זמין לרכישה עצמאית באתר. */
  purchasable: boolean;
};

export const plans: Plan[] = [
  {
    id: "trial-month",
    family: "trial",
    name: "חודש היכרות",
    shortName: "חודש היכרות",
    tagline: "חודש שלם, עד 3 אימונים בשבוע, בלי התחייבות.",
    sessionsPerWeek: 3,
    // החלטת העסק: מחיר במקום 400 ₪, מחיר אתר 299 ₪ (ללא 10% נוספים).
    storeMonthly: 400,
    billing: "one-time",
    onlineDiscount: false,
    siteFixedPrice: 299,
    features: [
      "עד 3 אימונים בשבוע",
      "אימונים בהדרכה מלאה",
      "תוכנית אימונים מותאמת אישית",
      "ללא התחייבות",
    ],
    purchasable: true,
  },
  {
    id: "group-1",
    family: "group",
    name: "אימונים קבוצתיים – פעם בשבוע",
    shortName: "פעם בשבוע",
    tagline: "אימון מקצועי, תוצאות אמיתיות.",
    sessionsPerWeek: 1,
    storeMonthly: 250,
    billing: "monthly",
    onlineDiscount: true,
    features: [
      "אימונים בהדרכה מלאה",
      "תוכנית אימונים קבוצתית מותאמת אישית",
      "מעקב אישי לאורך כל הדרך",
      "התאמות במהלך האימון",
    ],
    purchasable: true,
  },
  {
    id: "group-2",
    family: "group",
    name: "אימונים קבוצתיים – עד 2 בשבוע",
    shortName: "עד 2 בשבוע",
    tagline: "אימון מקצועי, תוצאות אמיתיות.",
    sessionsPerWeek: 2,
    storeMonthly: 365,
    billing: "monthly",
    onlineDiscount: true,
    features: [
      "אימונים בהדרכה מלאה",
      "תוכנית אימונים קבוצתית מותאמת אישית",
      "מעקב אישי לאורך כל הדרך",
      "התאמות במהלך האימון",
    ],
    purchasable: true,
  },
  {
    id: "group-3",
    family: "group",
    name: "אימונים קבוצתיים – עד 3 בשבוע",
    shortName: "עד 3 בשבוע",
    tagline: "אימון מקצועי, תוצאות אמיתיות.",
    sessionsPerWeek: 3,
    storeMonthly: 400,
    billing: "monthly",
    onlineDiscount: true,
    features: [
      "אימונים בהדרכה מלאה",
      "תוכנית אימונים קבוצתית מותאמת אישית",
      "מעקב אישי לאורך כל הדרך",
      "התאמות במהלך האימון",
    ],
    purchasable: true,
  },
  {
    id: "commit-6",
    family: "commitment",
    name: "מנוי התמדה – חצי שנתי",
    shortName: "חצי שנתי",
    tagline: "יותר התמדה, יותר תוצאות – והרבה יותר משתלם.",
    sessionsPerWeek: 3,
    storeMonthly: 365,
    billing: "commitment",
    commitmentMonths: 6,
    onlineDiscount: true,
    // TODO(business): לאשר מספר תשלומים מקסימלי
    maxInstallments: 6,
    features: [
      "3 אימונים בשבוע",
      "אימונים בהדרכה מלאה",
      "תוכנית אימונים מותאמת אישית",
      "מעקב אישי לאורך כל הדרך",
    ],
    purchasable: true,
  },
  {
    id: "commit-12",
    family: "commitment",
    name: "מנוי התמדה – שנתי",
    shortName: "שנתי",
    tagline: "יותר התמדה, יותר תוצאות – והרבה יותר משתלם.",
    sessionsPerWeek: 3,
    storeMonthly: 350,
    billing: "commitment",
    commitmentMonths: 12,
    onlineDiscount: true,
    // TODO(business): לאשר מספר תשלומים מקסימלי
    maxInstallments: 12,
    badge: "הכי משתלם",
    features: [
      "3 אימונים בשבוע",
      "אימונים בהדרכה מלאה",
      "תוכנית אימונים מותאמת אישית",
      "מעקב אישי לאורך כל הדרך",
    ],
    purchasable: true,
  },
  {
    id: "vip",
    family: "vip",
    name: "ליווי מתקדם (VIP)",
    shortName: "VIP",
    tagline: "למי שרוצה לקחת את הצעד הבא. מעטפת מלאה של עד 4 אימונים בשבוע.",
    sessionsPerWeek: 4,
    storeMonthly: 490,
    billing: "monthly",
    onlineDiscount: true,
    features: [
      "עד 4 אימונים בשבוע",
      "תוכנית אימונים מותאמת אישית",
      "עדכון אישי של התוכנית אחת ל-3 חודשים",
      "מעקב תזונה אישי עם AI",
      "המלצות שבועיות למשקלי עבודה",
      "מעקב והתאמות אישיות לאורך כל הדרך",
    ],
    purchasable: true,
  },
];

export function getPlan(id: string | null | undefined): Plan | undefined {
  return plans.find((p) => p.id === id);
}
