import type { Metadata } from "next";
import { listOrders, ordersEnabled, type OrderStatus } from "@/lib/server/orders";
import { formatILS } from "@/lib/pricing";
import { AdminNav } from "./AdminNav";

export const metadata: Metadata = { title: "ניהול", robots: { index: false, follow: false } };

const labels: Record<OrderStatus, string> = { pending: "לא הושלמה", paid: "שולמה", failed: "נכשלה", cancelled: "בוטלה", manual: "ידנית" };

/** מוגן ב-Basic Auth דרך src/proxy.ts (ADMIN_USER / ADMIN_PASSWORD). */
export default async function Admin({ searchParams }: PageProps<"/admin">) {
  const sp = await searchParams;
  const status = (typeof sp.status === "string" ? sp.status : undefined) as OrderStatus | undefined;
  if (!ordersEnabled()) {
    return <main className="p-10"><AdminNav current="orders" /><h1 className="text-2xl font-bold">ניהול</h1><p className="mt-4 text-mute">מסד הנתונים לא מחובר (DATABASE_URL). אין עסקאות להצגה.</p></main>;
  }
  const orders = await listOrders(status);
  const all = status ? await listOrders() : orders;
  const paid = all.filter((o) => o.status === "paid");
  const pending = all.filter((o) => o.status === "pending");
  const revenue = paid.reduce((s, o) => s + o.amount, 0);
  const conv = all.length ? Math.round((paid.length / all.length) * 100) : 0;

  return (
    <main className="mx-auto max-w-7xl p-6 md:p-10">
      <AdminNav current="orders" />
      <h1 className="text-3xl font-black">ניהול – רכישות ולידים</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        {[["רכישות", paid.length], ["הכנסות", formatILS(revenue)], ["לא הושלמו (נטישה)", pending.length], ["השלמת תשלום", `${conv}%`]].map(([l, v]) => (
          <div key={String(l)} className="rounded-2xl border border-bone/10 bg-coal p-5"><p className="text-sm text-mute">{l}</p><p className="mt-1 text-2xl font-bold">{v}</p></div>
        ))}
      </div>
      <nav className="mt-8 flex gap-2 text-sm">
        {[undefined, "paid", "pending", "failed"].map((s) => (
          <a key={s ?? "all"} href={s ? `?status=${s}` : "?"} className={`rounded-full border px-4 py-1.5 ${status === s ? "border-gold text-gold-hi" : "border-bone/15"}`}>{s ? labels[s as OrderStatus] : "הכול"}</a>
        ))}
      </nav>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-bone/10">
        <table className="w-full text-sm">
          <thead className="bg-coal text-mute"><tr>{["תאריך", "שם", "טלפון", "מייל", "מסלול", "סכום", "מתחם", "מקור", "סטטוס"].map((h) => <th key={h} className="p-3 text-start font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-bone/5">
                <td className="p-3 whitespace-nowrap">{o.createdAt.toLocaleString("he-IL")}</td>
                <td className="p-3">{o.fullName}</td>
                <td className="p-3" dir="ltr"><a href={`https://wa.me/${o.phone.replace(/\D/g, "").replace(/^0/, "972")}`} className="text-gold">{o.phone}</a></td>
                <td className="p-3" dir="ltr">{o.email}</td>
                <td className="p-3">{o.planName}</td>
                <td className="p-3">{formatILS(o.amount)}</td>
                <td className="p-3">{o.audience === "women" ? "נשים" : "גברים"}</td>
                <td className="p-3 text-xs text-mute">{[o.utm.utm_source, o.utm.utm_campaign].filter(Boolean).join(" / ") || "—"}</td>
                <td className="p-3">{labels[o.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
