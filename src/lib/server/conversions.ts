import "server-only";
import { createHash } from "node:crypto";
import type { Order } from "./orders";
import { toIntlPhone } from "./notify";

/**
 * המרת רכישה מצד השרת — נשלחת פעם אחת, אחרי אישור הסליקה.
 * event_id = מזהה ההזמנה → Meta מבצעת de-duplication מול ה-Pixel בדפדפן (עמוד ההצלחה).
 * - Meta Conversions API: META_PIXEL_ID (NEXT_PUBLIC_META_PIXEL_ID) + META_CAPI_TOKEN
 * - GA4 Measurement Protocol: NEXT_PUBLIC_GA4_ID + GA4_API_SECRET
 */
const sha = (v: string) => createHash("sha256").update(v.trim().toLowerCase()).digest("hex");

export async function sendPurchaseConversions(o: Order, ctx: { ip?: string; ua?: string; fbp?: string; fbc?: string; gaClientId?: string }) {
  await Promise.allSettled([meta(o, ctx), ga4(o, ctx)]);
}

async function meta(o: Order, ctx: { ip?: string; ua?: string; fbp?: string; fbc?: string }) {
  const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_TOKEN;
  if (!pixel || !token) return;
  const [fn, ...rest] = o.fullName.split(" ");
  const body = {
    data: [{
      event_name: "Purchase",
      event_time: Math.floor(Date.now() / 1000),
      event_id: o.id,
      action_source: "website",
      event_source_url: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/join`,
      user_data: {
        em: [sha(o.email)],
        ph: [sha(toIntlPhone(o.phone))],
        fn: [sha(fn ?? "")],
        ln: rest.length ? [sha(rest.join(" "))] : undefined,
        country: [sha("il")],
        client_ip_address: ctx.ip,
        client_user_agent: ctx.ua,
        fbp: ctx.fbp,
        fbc: ctx.fbc,
      },
      custom_data: { currency: "ILS", value: o.amount, content_ids: [o.planId], content_name: o.planName, content_type: "product" },
    }],
  };
  const r = await fetch(`https://graph.facebook.com/v21.0/${pixel}/events?access_token=${encodeURIComponent(token)}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  if (!r.ok) console.error("[capi]", r.status, await r.text());
}

async function ga4(o: Order, ctx: { gaClientId?: string }) {
  const id = process.env.NEXT_PUBLIC_GA4_ID;
  const secret = process.env.GA4_API_SECRET;
  if (!id || !secret) return;
  const r = await fetch(`https://www.google-analytics.com/mp/collect?measurement_id=${id}&api_secret=${secret}`, {
    method: "POST",
    body: JSON.stringify({
      client_id: ctx.gaClientId || o.id,
      events: [{ name: "purchase", params: { transaction_id: o.id, currency: "ILS", value: o.amount, items: [{ item_id: o.planId, item_name: o.planName, price: o.amount, quantity: 1 }] } }],
    }),
  });
  if (!r.ok) console.error("[ga4-mp]", r.status);
}
