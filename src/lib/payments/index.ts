import "server-only";
import type { PaymentProvider } from "./types";
import { mockProvider } from "./mock";

/**
 * רישום ספקים. כרגע לא מחובר ספק — ממתין לבחירת חברת הסליקה ולפרטי מסוף.
 * כדי לחבר: לממש PaymentProvider בקובץ payments/<provider>.ts, להוסיף כאן, ולהגדיר PAYMENT_PROVIDER=<id>.
 */
const providers: Record<string, () => PaymentProvider> = {
  mock: () => {
    if (process.env.VERCEL_ENV === "production" || !process.env.MOCK_PAYMENTS_SECRET) throw new Error("mock payments disabled");
    return mockProvider;
  },
  // cardcom: () => cardcom,
  // grow: () => grow,
};

export function getPaymentProvider(): PaymentProvider | null {
  const id = process.env.PAYMENT_PROVIDER;
  if (!id) return null;
  const factory = providers[id];
  if (!factory) {
    console.error(`[payments] PAYMENT_PROVIDER="${id}" is not implemented`);
    return null;
  }
  try {
    return factory();
  } catch (e) {
    console.error("[payments]", e);
    return null;
  }
}
