import { NextResponse, type NextRequest } from "next/server";
import { checkoutSchema } from "@/lib/checkout-schema";
import { getPlan } from "@/content/plans";
import { priceFor } from "@/lib/pricing";
import { rateLimit } from "@/lib/server/rate-limit";
import { attachPayment, createOrGetOrder, ordersEnabled } from "@/lib/server/orders";
import { getPaymentProvider } from "@/lib/payments";

/**
 * POST /api/checkout
 * 1. ולידציה + honeypot + rate limit
 * 2. מחיר מחושב בשרת בלבד מתוך content/plans.ts
 * 3. יצירת הזמנה (idempotent) → 4. עמוד תשלום אצל ספק הסליקה
 * אם אין מסד נתונים או ספק סליקה מוגדרים — mode:"manual" (הלקוח מועבר לוואטסאפ עם הפרטים). לא מציגים סליקה שאינה פעילה.
 */
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`checkout:${ip}`)) {
    return NextResponse.json({ error: "יותר מדי ניסיונות. נסו שוב בעוד כמה דקות." }, { status: 429 });
  }

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "בקשה לא תקינה" }, { status: 400 }); }
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "פרטים לא תקינים", fields: parsed.error.flatten().fieldErrors }, { status: 422 });
  }
  const input = parsed.data;
  if (input.company) return NextResponse.json({ ok: true, mode: "manual" }); // בוט — מתעלמים בשקט

  const plan = getPlan(input.planId);
  if (!plan || !plan.purchasable) return NextResponse.json({ error: "המסלול לא נמצא" }, { status: 404 });
  const price = priceFor(plan);
  // מנויי התמדה: תשלום מראש על כל התקופה, בתשלומים בכרטיס אשראי (החלטת העסק). אחרת: חודש אחד / חד־פעמי.
  const amount = price.chargeNow;
  const installments = price.installments;

  const provider = getPaymentProvider();
  if (!ordersEnabled() || !provider) {
    return NextResponse.json({ ok: true, mode: "manual", amount, installments, planName: plan.name });
  }

  const utm = {
    ...input.utm,
    _ip: ip,
    _ua: req.headers.get("user-agent")?.slice(0, 300) ?? "",
    _fbp: req.cookies.get("_fbp")?.value ?? "",
    _fbc: req.cookies.get("_fbc")?.value ?? "",
    _ga: req.cookies.get("_ga")?.value?.split(".").slice(-2).join(".") ?? "",
  };

  try {
    const { order, existed } = await createOrGetOrder({
      idempotencyKey: input.idempotencyKey,
      planId: plan.id, planName: plan.name, billing: plan.billing,
      amount, installments, monthly: price.siteMonthly, storeMonthly: price.storeMonthly,
      fullName: input.fullName, phone: input.phone, email: input.email, audience: input.audience,
      marketingOptIn: input.marketingOptIn, utm, status: "pending",
    });
    if (order.status === "paid") return NextResponse.json({ ok: true, mode: "paid", orderId: order.id });
    if (existed && order.paymentUrl) return NextResponse.json({ ok: true, mode: "redirect", url: order.paymentUrl, orderId: order.id });

    const base = process.env.NEXT_PUBLIC_SITE_URL ?? req.nextUrl.origin;
    const { url, providerRef } = await provider.createPaymentPage(order, {
      success: `${base}/join/success?order=${order.id}`,
      cancel: `${base}/join?plan=${plan.id}&cancelled=1`,
      webhook: `${base}/api/payments/webhook`,
    });
    await attachPayment(order.id, provider.id, providerRef, url);
    return NextResponse.json({ ok: true, mode: "redirect", url, orderId: order.id });
  } catch (e) {
    console.error("[checkout]", e);
    return NextResponse.json({ error: "אירעה תקלה ביצירת התשלום. נסו שוב או דברו איתנו בוואטסאפ." }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}

