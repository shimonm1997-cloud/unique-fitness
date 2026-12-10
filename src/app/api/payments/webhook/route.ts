import { NextResponse } from "next/server";
import { getPaymentProvider } from "@/lib/payments";
import { getOrder, markFailed, markNotified, markPaid } from "@/lib/server/orders";
import { notifyPurchase } from "@/lib/server/notify";
import { sendPurchaseConversions } from "@/lib/server/conversions";

/**
 * Webhook מספק הסליקה — המקור היחיד לאישור תשלום.
 * idempotent: markPaid מחזיר true רק פעם אחת → הודעות והמרות נשלחות פעם אחת בלבד.
 */
export async function POST(req: Request) {
  const provider = getPaymentProvider();
  if (!provider) return NextResponse.json({ error: "payments not configured" }, { status: 503 });

  const result = await provider.verifyWebhook(req);
  if (!result) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const order = await getOrder(result.orderId);
  if (!order) return NextResponse.json({ error: "order not found" }, { status: 404 });

  if (result.status === "failed") {
    await markFailed(order.id, result.raw);
    return NextResponse.json({ ok: true });
  }

  const first = await markPaid(order.id, result.providerRef, result.raw);
  if (first) {
    const paid = (await getOrder(order.id))!;
    const n = await notifyPurchase(paid);
    if (n.email || n.whatsapp) await markNotified(order.id);
    await sendPurchaseConversions(paid, {
      ip: paid.utm._ip, ua: paid.utm._ua, fbp: paid.utm._fbp || undefined, fbc: paid.utm._fbc || undefined, gaClientId: paid.utm._ga || undefined,
    });
  }
  return NextResponse.json({ ok: true });
}
