import type { CheckoutProvider } from "./types";

/**
 * ספק "קישור רכישה ב-Arbox": לכל מסלול ומתחם מוגדר קישור לפריט בחנות של Arbox.
 * הלקוח משלם בעמוד של Arbox (Pelecard / ישראכרט); Arbox פותח את הלקוח, המנוי והוראת הקבע.
 * האתר רק מעביר אליו — אין כאן קריאות API ואין שינוי נתונים בחשבון Arbox.
 */
export const arboxLinkProvider: CheckoutProvider = {
  id: "arbox-link",
  label: "קישורי רכישה של Arbox",
  resolve({ plan, audience, settings }) {
    if (!plan.active || !plan.audiences.includes(audience)) return { status: "pending", reason: "plan-unavailable" };
    if (!settings.enabled) return { status: "pending", reason: "disabled" };
    const url = plan.checkout[audience];
    if (!url) return { status: "pending", reason: "no-link" };
    return { status: "ready", url };
  },
};
