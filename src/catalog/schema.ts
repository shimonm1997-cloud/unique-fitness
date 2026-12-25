import { z } from "zod";

/**
 * מבנה התוכן של האתר: מסלולים, מחירים, מבצעים, קישורי רכישה, טקסטים, מדיה, המלצות ושאלות.
 * ערכי ברירת המחדל נמצאים ב-defaults.ts; ממשק הניהול (/admin/site) שומר גרסאות ערוכות במסד.
 * כל רכיב באתר קורא מכאן. אין מחירים או מסלולים קבועים בתוך רכיבים.
 */

export const AUDIENCES = ["men", "women"] as const;
export const audienceSchema = z.enum(AUDIENCES);
export type Audience = z.infer<typeof audienceSchema>;

const scopeSchema = z.enum(["all", "men", "women"]);
export type Scope = z.infer<typeof scopeSchema>;

const text = (max = 400) => z.string().trim().max(max);
const required = (max = 400) => z.string().trim().min(1, "שדה חובה").max(max);

/** נתיב מקומי (/media/...) או כתובת https. */
const mediaSrc = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v.startsWith("/") || v.startsWith("https://"), "נתיב שמתחיל ב-/ או כתובת https");

/** קישור רכישה: ריק = עוד לא הוגדר. */
const checkoutUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v === "" || v.startsWith("https://"), "קישור חייב להתחיל ב-https://");

const isoDate = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "תאריך בפורמט YYYY-MM-DD");

export const mediaItemSchema = z
  .object({
    kind: z.enum(["image", "video"]),
    src: mediaSrc,
    poster: z.union([mediaSrc, z.literal("")]).optional(),
    alt: required(200),
    /** object-position, למשל "50% 25%" */
    position: text(40).optional(),
  })
  .nullable();
export type MediaItem = z.infer<typeof mediaItemSchema>;

const galleryItemSchema = z.object({ src: mediaSrc, alt: required(200), position: text(40).optional() });
export type GalleryItem = z.infer<typeof galleryItemSchema>;

const pairSchema = z.object({ title: required(160), text: text(800) });
export type Pair = z.infer<typeof pairSchema>;

/* ───────────── מחירים ומסלולים ───────────── */

export const pricingSchema = z.object({
  /** הנחת רכישה באתר באחוזים (החלטת העסק: 10). */
  onlineDiscountPercent: z.number().min(0).max(90),
  /** עיגול מחיר האתר כלפי מטה לשקל שלם. */
  roundDownToShekel: z.boolean(),
});
export type Pricing = z.infer<typeof pricingSchema>;

export const PLAN_FAMILIES = ["trial", "group", "commitment", "vip"] as const;
export const BILLING_TYPES = ["monthly", "commitment", "one-time"] as const;

export const planSchema = z
  .object({
    id: z.string().trim().regex(/^[a-z0-9-]{2,40}$/, "מזהה באנגלית קטנה, ספרות ומקפים"),
    active: z.boolean(),
    order: z.number().int().min(0).max(999),
    audiences: z.array(audienceSchema).min(1, "יש לבחור לפחות מתחם אחד"),
    /** קבוצת תצוגה: מסלולים מאותה קבוצה מוצגים בכרטיס אחד עם בורר. */
    family: z.enum(PLAN_FAMILIES),
    name: required(80),
    shortName: required(40),
    tagline: text(200),
    sessionsPerWeek: z.number().int().min(1).max(7),
    billing: z.enum(BILLING_TYPES),
    commitmentMonths: z.number().int().min(1).max(36).optional(),
    /** מחיר במקום / מחיר קודם (₪ לחודש; בחד־פעמי: הסכום). */
    storeMonthly: z.number().min(0).max(100000),
    /** האם הנחת האתר חלה על המסלול. */
    onlineDiscount: z.boolean(),
    /** מחיר אתר קבוע (גובר על חישוב ההנחה). */
    siteFixedPrice: z.number().min(0).max(100000).nullable().optional(),
    maxInstallments: z.number().int().min(1).max(36).optional(),
    features: z.array(required(160)).max(12),
    badge: text(40).optional(),
    /** קישורי רכישה ב-Arbox לפי מתחם. ריק = כפתור במצב הכנה. */
    checkout: z.object({ men: checkoutUrl, women: checkoutUrl }),
  })
  .refine((p) => p.billing !== "commitment" || !!p.commitmentMonths, { message: "במנוי התחייבות יש להגדיר מספר חודשים", path: ["commitmentMonths"] });
export type Plan = z.infer<typeof planSchema>;

export const plansSchema = z
  .array(planSchema)
  .min(1)
  .refine((list) => new Set(list.map((p) => p.id)).size === list.length, "מזהה מסלול כפול");

export const promotionSchema = z.object({
  id: z.string().trim().regex(/^[a-z0-9-]{2,40}$/, "מזהה באנגלית קטנה, ספרות ומקפים"),
  active: z.boolean(),
  /** כיתוב על כרטיס המסלול, למשל "מבצע פתיחה". */
  label: required(40),
  /** הנחה מהמחיר במקום. אם ההנחה הרגילה של האתר גבוהה יותר — היא נשארת. */
  discountPercent: z.number().min(1).max(90),
  /** ריק = כל המסלולים. */
  planIds: z.array(z.string()),
  startsAt: isoDate,
  endsAt: isoDate,
});
export type Promotion = z.infer<typeof promotionSchema>;
export const promotionsSchema = z.array(promotionSchema).max(20);

export const checkoutSettingsSchema = z.object({
  /** מתג ראשי: כל עוד כבוי, כל כפתורי הרכישה במצב הכנה (גם אם הוגדרו קישורים). */
  enabled: z.boolean(),
  provider: z.enum(["arbox-link"]),
  /** טקסט שמוצג במצב הכנה, במקום כפתור הרכישה. */
  pendingNote: text(300),
});
export type CheckoutSettings = z.infer<typeof checkoutSettingsSchema>;

/* ───────────── טקסטים ───────────── */

const audienceCopySchema = z.object({
  label: required(40),
  hero: z.object({ eyebrow: text(80), title: required(40), titleAccent: text(40), sub: text(400) }),
  compound: z.object({ title: required(80), text: text(500), points: z.array(required(120)).max(6) }),
  solutionTitle: text(200),
  solutionSub: text(500),
  schedule: z.array(pairSchema).max(4),
});
export type AudienceCopy = z.infer<typeof audienceCopySchema>;

const personSchema = z.object({ name: required(40), role: text(80), text: text(800) });

export const copySchema = z.object({
  men: audienceCopySchema,
  women: audienceCopySchema,
  /** עובדות קצרות מתחת ל-Hero. אפשר להשתמש בתגיות מחיר (ראו tokens.ts). */
  facts: z.array(z.object({ big: required(20), small: required(80) })).max(4),
  brand: z.object({ eyebrow: text(60), title: required(80), text: text(600), pillars: z.array(pairSchema).max(4) }),
  differentiation: z.object({ title: required(80), titleAccent: text(60), sub: text(300), items: z.array(pairSchema).max(9) }),
  method: z.object({ steps: z.array(pairSchema).min(1).max(5) }),
  myths: z.array(pairSchema).max(6),
  experience: z.object({ title: required(80), sub: text(300), points: z.array(pairSchema).max(6) }),
  about: z.object({ title: required(80), people: z.array(personSchema).max(3) }),
  plansIntro: z.object({ title: required(80), sub: text(300), trust: text(200) }),
  finalCta: z.object({ title: required(80), titleAccent: text(60), sub: text(300) }),
  /** אזור סרט התדמית. */
  film: z.object({ eyebrow: text(60), title: text(80), sub: text(300) }).default({ eyebrow: "", title: "", sub: "" }),
});
export type Copy = z.infer<typeof copySchema>;

/* ───────────── המלצות ושאלות ───────────── */

export const testimonialSchema = z.object({
  id: z.string().trim().regex(/^[a-z0-9-]{2,40}$/, "מזהה באנגלית קטנה, ספרות ומקפים"),
  active: z.boolean(),
  /** חובה: אישור בכתב מהמתאמן/ת לפרסום. בלי אישור ההמלצה לא מוצגת. */
  consent: z.boolean(),
  name: required(60),
  meta: text(80).optional(),
  audience: scopeSchema,
  quote: required(600),
  /** סיפור הצלחה במילים של המתאמן/ת. */
  story: text(1500).optional(),
  image: z.union([mediaSrc, z.literal("")]).optional(),
  video: z.union([mediaSrc, z.literal("")]).optional(),
  poster: z.union([mediaSrc, z.literal("")]).optional(),
});
export type Testimonial = z.infer<typeof testimonialSchema>;
export const testimonialsSchema = z.array(testimonialSchema).max(40);

export const faqItemSchema = z.object({ q: required(200), a: required(1500), audience: scopeSchema });
export type FaqItem = z.infer<typeof faqItemSchema>;
export const faqSchema = z.array(faqItemSchema).max(40);

/* ───────────── מדיה ───────────── */

export const mediaSchema = z.object({
  hero: z.object({ men: mediaItemSchema, women: mediaItemSchema }),
  /** תמונת השיטה לכל מתחם. (פורמט ישן – פריט אחד – מוחל על שניהם.) */
  method: z.preprocess(
    (v) => (v === null || (typeof v === "object" && v !== null && "kind" in v) ? { men: v, women: v } : v),
    z.object({ men: mediaItemSchema, women: mediaItemSchema }),
  ),
  compound: z.object({ men: mediaItemSchema, women: mediaItemSchema }),
  about: mediaItemSchema,
  finalCta: mediaItemSchema,
  /** סרט תדמית: לרוחב למחשב, לאורך למובייל (נבחר לפי המסך). ריק = האזור מוסתר. */
  film: z.object({ desktop: mediaItemSchema, mobile: mediaItemSchema }).default({ desktop: null, mobile: null }),
  gallery: z.object({ men: z.array(galleryItemSchema).max(12), women: z.array(galleryItemSchema).max(12) }),
});
export type Media = z.infer<typeof mediaSchema>;

/* ───────────── הכול יחד ───────────── */

export const sectionSchemas = {
  pricing: pricingSchema,
  plans: plansSchema,
  promotions: promotionsSchema,
  checkout: checkoutSettingsSchema,
  copy: copySchema,
  faq: faqSchema,
  testimonials: testimonialsSchema,
  media: mediaSchema,
} as const;

export type SectionKey = keyof typeof sectionSchemas;
export const SECTION_KEYS = Object.keys(sectionSchemas) as SectionKey[];

export type SiteContent = { [K in SectionKey]: z.infer<(typeof sectionSchemas)[K]> };
