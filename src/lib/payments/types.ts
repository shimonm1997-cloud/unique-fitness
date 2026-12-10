import type { Order } from "@/lib/server/orders";

/**
 * ממשק אחיד לספק סליקה ישראלי (Cardcom / Tranzila / Grow-Meshulam / PayPlus / Hyp ...).
 * עקרונות: עמוד תשלום מתארח אצל הספק (Hosted / iFrame) → פרטי אשראי לא עוברים בשרת שלנו.
 * אישור עסקה נקבע רק לפי webhook / אימות שרת-לשרת מול הספק — לא לפי חזרת הדפדפן.
 */
export interface PaymentProvider {
  id: string;
  /** יוצר עמוד תשלום ומחזיר URL להפניה. */
  createPaymentPage(order: Order, urls: { success: string; cancel: string; webhook: string }): Promise<{ url: string; providerRef: string | null }>;
  /** מאמת קריאת webhook (חתימה / אימות מול API של הספק) ומחזיר את התוצאה. */
  verifyWebhook(req: Request): Promise<{ orderId: string; status: "paid" | "failed"; providerRef: string | null; raw: unknown } | null>;
}
