import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { PaymentProvider } from "./types";

/**
 * ספק בדיקות בלבד (staging / QA) — מדמה ספק סליקה כדי לבדוק את כל המשפך מקצה לקצה.
 * פעיל רק עם PAYMENT_PROVIDER=mock + MOCK_PAYMENTS_SECRET, ולעולם לא כש-VERCEL_ENV=production.
 * ה-webhook מאומת בחתימת HMAC, בדיוק כמו בספק אמיתי.
 */
const secret = () => process.env.MOCK_PAYMENTS_SECRET ?? "";
export const signMock = (body: string) => createHmac("sha256", secret()).update(body).digest("hex");

export const mockProvider: PaymentProvider = {
  id: "mock",
  async createPaymentPage(order, urls) {
    return { url: `${urls.success}&mock=1`, providerRef: `mock_${order.id.slice(0, 8)}` };
  },
  async verifyWebhook(req) {
    const body = await req.text();
    const sig = req.headers.get("x-mock-signature") ?? "";
    const expected = signMock(body);
    if (!secret() || sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const d = JSON.parse(body) as { orderId: string; status: "paid" | "failed" };
    return { orderId: d.orderId, status: d.status, providerRef: null, raw: d };
  },
};
