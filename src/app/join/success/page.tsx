import type { Metadata } from "next";
import Link from "next/link";
import { getOrder } from "@/lib/server/orders";
import { fullAddress, mapsUrl, wazeUrl, whatsappLink } from "@/content/site";
import { formatILS } from "@/lib/pricing";
import { Logo } from "@/components/ui/Logo";
import { PurchasePixel } from "./PurchasePixel";

export const metadata: Metadata = { title: "ההצטרפות הושלמה", robots: { index: false } };

/** מציג הצלחה רק אם ההזמנה אושרה ע״י ספק הסליקה (status=paid). */
export default async function Success({ searchParams }: PageProps<"/join/success">) {
  const sp = await searchParams;
  const order = typeof sp.order === "string" ? await getOrder(sp.order) : null;
  const paid = order?.status === "paid";
  const wa = whatsappLink(order ? `היי, הצטרפתי עכשיו באתר (${order.planName}). מספר הזמנה: ${order.id}` : undefined);

  return (
    <main id="main" className="grid min-h-svh place-items-center bg-ink px-5 py-16">
      <div className="w-full max-w-xl text-center">
        <Logo className="mb-10" />
        {paid && order ? (
          <>
            <PurchasePixel orderId={order.id} value={order.amount} planId={order.planId} />
            <div className="mx-auto grid size-20 place-items-center rounded-full bg-gold-grad text-4xl text-ink" aria-hidden="true">✓</div>
            <h1 className="mt-6 text-4xl font-black">ברוך הבא ל-UNIQUE!</h1>
            <p className="mt-3 text-bone/80">{order.planName} · {formatILS(order.amount)} · אישור נשלח אליך במייל</p>
            <ol className="mt-10 space-y-4 rounded-3xl border border-white/10 bg-coal p-7 text-start">
              <li><b className="text-gold">1.</b> נחזור אליך לתיאום האימון הראשון.</li>
              <li><b className="text-gold">2.</b> לפני האימון הראשון ממלאים הצהרת בריאות.</li>
              <li><b className="text-gold">3.</b> מגיעים: {fullAddress} · <a href={wazeUrl} className="text-gold underline">Waze</a> · <a href={mapsUrl} className="text-gold underline">Maps</a></li>
            </ol>
            <p className="mt-6 text-xs text-mute">מספר הזמנה: {order.id}</p>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-black">מאמתים את התשלום…</h1>
            <p className="mt-3 text-bone/80">אם החיוב בוצע, האישור יגיע אליך תוך דקות. אפשר לרענן את העמוד.</p>
          </>
        )}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {wa && <a href={wa} className="inline-flex h-12 items-center justify-center rounded-full bg-[#25D366] px-6 font-bold text-white">דברו איתנו בוואטסאפ</a>}
          <Link href="/" className="inline-flex h-12 items-center justify-center rounded-full border border-white/20 px-6">לדף הבית</Link>
        </div>
      </div>
    </main>
  );
}
