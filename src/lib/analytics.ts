"use client";

/**
 * שכבת מדידה אחת לכל האתר. כל אירוע נשלח ל-dataLayer (GTM), ל-GA4 (gtag) ול-Meta Pixel (fbq)
 * — רק אם הם נטענו (כלומר הוגדרו מזהים והמשתמש אישר עוגיות).
 *
 * אירועי המשפך:
 *   select_audience · view_compound · view_plans · select_plan · begin_checkout (עמוד הבחירה)
 *   checkout_click (מעבר ל-Arbox) · checkout_pending_contact (מצב הכנה → וואטסאפ) · checkout_return, video_play, video_complete (עמוד תודה)
 *   quiz_start / quiz_answer / quiz_complete · cta_click · whatsapp_click
 *
 * purchase לא נשלח מהדפדפן: חזרה לעמוד התודה אינה הוכחה לתשלום.
 * הוא יישלח רק אחרי אימות מול Arbox (ראו README – "מדידת רכישה").
 */

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

/** מיפוי אירועי האתר לאירועים הסטנדרטיים של Meta. */
const metaStandard: Record<string, string> = {
  view_plans: "ViewContent",
  select_plan: "AddToCart",
  begin_checkout: "InitiateCheckout",
  checkout_pending_contact: "Contact",
  quiz_complete: "CompleteRegistration",
};

export function track(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  const withUtm = { ...params, ...getStoredUtm() };
  window.dataLayer?.push({ event, ...withUtm });
  window.gtag?.("event", event, withUtm);
  const meta = metaStandard[event];
  if (meta) window.fbq?.("track", meta, params);
  else window.fbq?.("trackCustom", event, params);
  if (process.env.NODE_ENV !== "production") console.debug("[track]", event, withUtm);
}

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"];
const UTM_STORE = "uf_attr";

/** שומר UTM / click ids של הכניסה הראשונה לסשן, כדי לשייך רכישה למקור. */
export function captureUtm() {
  if (typeof window === "undefined") return;
  const sp = new URLSearchParams(window.location.search);
  const found: Record<string, string> = {};
  for (const k of UTM_KEYS) {
    const v = sp.get(k);
    if (v) found[k] = v.slice(0, 200);
  }
  if (Object.keys(found).length) {
    found.landing = window.location.pathname;
    sessionStorage.setItem(UTM_STORE, JSON.stringify(found));
  }
}

export function getStoredUtm(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(sessionStorage.getItem(UTM_STORE) ?? "{}");
  } catch {
    return {};
  }
}
