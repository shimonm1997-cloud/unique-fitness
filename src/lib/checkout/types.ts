import type { Audience, CheckoutSettings, Plan } from "@/catalog/types";

/**
 * CheckoutProvider – שכבת השירות בין האתר לבין מקום התשלום.
 *
 * האתר לא סולק בעצמו ולא שומר פרטי אשראי. ספק מחזיר לכל (מסלול × מתחם) אחד משני מצבים:
 *   ready   – יש לאן להעביר את הלקוח להשלמת התשלום (למשל קישור רכישה ב-Arbox).
 *   pending – אין עדיין חיבור; הכפתור מוצג במצב הכנה ולא כאילו הרכישה פעילה.
 *
 * להוספת ספק חדש: לממש את הממשק בקובץ נפרד ולרשום אותו ב-index.ts.
 */
export type CheckoutRequest = { plan: Plan; audience: Audience; settings: CheckoutSettings };

export type PendingReason = "disabled" | "no-link" | "plan-unavailable";

export type CheckoutState = { status: "ready"; url: string } | { status: "pending"; reason: PendingReason };

export interface CheckoutProvider {
  id: CheckoutSettings["provider"];
  /** שם לתצוגה בממשק הניהול. */
  label: string;
  resolve(req: CheckoutRequest): CheckoutState;
}
