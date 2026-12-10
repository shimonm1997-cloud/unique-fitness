import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "./db";

export type OrderStatus = "pending" | "paid" | "failed" | "cancelled" | "manual";

export type NewOrder = {
  idempotencyKey: string;
  planId: string;
  planName: string;
  billing: string;
  amount: number;
  /** מספר תשלומים מקסימלי שמותר בעמוד הסליקה */
  installments: number;
  monthly: number;
  storeMonthly: number;
  fullName: string;
  phone: string;
  email: string;
  audience: string;
  marketingOptIn: boolean;
  utm: Record<string, string>;
  status: OrderStatus;
};

export type Order = NewOrder & {
  id: string;
  provider: string | null;
  providerRef: string | null;
  paymentUrl: string | null;
  createdAt: Date;
  paidAt: Date | null;
  notifiedAt: Date | null;
};

type Row = Record<string, unknown>;
const map = (r: Row): Order => ({
  id: r.id as string,
  idempotencyKey: r.idempotency_key as string,
  status: r.status as OrderStatus,
  planId: r.plan_id as string,
  planName: r.plan_name as string,
  billing: r.billing as string,
  amount: Number(r.amount_ils),
  installments: Number(r.installments ?? 1),
  monthly: Number(r.monthly_ils),
  storeMonthly: Number(r.store_monthly_ils),
  fullName: r.full_name as string,
  phone: r.phone as string,
  email: r.email as string,
  audience: r.audience as string,
  marketingOptIn: Boolean(r.marketing_opt_in),
  utm: (r.utm as Record<string, string>) ?? {},
  provider: (r.provider as string) ?? null,
  providerRef: (r.provider_ref as string) ?? null,
  paymentUrl: (r.payment_url as string) ?? null,
  createdAt: r.created_at as Date,
  paidAt: (r.paid_at as Date) ?? null,
  notifiedAt: (r.notified_at as Date) ?? null,
});

export const ordersEnabled = () => db() !== null;

/**
 * יוצר הזמנה, או מחזיר את הקיימת עבור אותו idempotency key (מניעת כפילויות).
 */
export async function createOrGetOrder(o: NewOrder): Promise<{ order: Order; existed: boolean }> {
  const sql = db();
  if (!sql) throw new Error("DATABASE_URL not configured");
  const id = randomUUID();
  const inserted = await sql<Row[]>`
    insert into orders (id, idempotency_key, status, plan_id, plan_name, billing, amount_ils, installments, monthly_ils, store_monthly_ils,
      full_name, phone, email, audience, marketing_opt_in, utm)
    values (${id}, ${o.idempotencyKey}, ${o.status}, ${o.planId}, ${o.planName}, ${o.billing}, ${o.amount}, ${o.installments}, ${o.monthly}, ${o.storeMonthly},
      ${o.fullName}, ${o.phone}, ${o.email}, ${o.audience}, ${o.marketingOptIn}, ${sql.json(o.utm)})
    on conflict (idempotency_key) do nothing
    returning *`;
  if (inserted[0]) {
    await logEvent(id, "created", { planId: o.planId, amount: o.amount });
    return { order: map(inserted[0]), existed: false };
  }
  const [row] = await sql<Row[]>`select * from orders where idempotency_key = ${o.idempotencyKey}`;
  return { order: map(row), existed: true };
}

export async function getOrder(id: string): Promise<Order | null> {
  const sql = db();
  if (!sql || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [row] = await sql<Row[]>`select * from orders where id = ${id}`;
  return row ? map(row) : null;
}

export async function attachPayment(id: string, provider: string, providerRef: string | null, paymentUrl: string) {
  const sql = db()!;
  await sql`update orders set provider = ${provider}, provider_ref = ${providerRef}, payment_url = ${paymentUrl}, updated_at = now() where id = ${id}`;
  await logEvent(id, "redirect", { provider });
}

/** מעבר ל-paid פעם אחת בלבד. מחזיר true רק בפעם הראשונה (כדי לא לשלוח הודעות/המרות כפולות). */
export async function markPaid(id: string, providerRef: string | null, payload: unknown): Promise<boolean> {
  const sql = db()!;
  const rows = await sql`update orders set status = 'paid', paid_at = now(), updated_at = now(),
      provider_ref = coalesce(${providerRef}, provider_ref)
    where id = ${id} and status <> 'paid' returning id`;
  await logEvent(id, "webhook_paid", payload);
  return rows.length > 0;
}

export async function markFailed(id: string, payload: unknown) {
  const sql = db()!;
  await sql`update orders set status = 'failed', updated_at = now() where id = ${id} and status = 'pending'`;
  await logEvent(id, "webhook_failed", payload);
}

export async function markNotified(id: string) {
  await db()!`update orders set notified_at = now() where id = ${id}`;
}

export async function logEvent(orderId: string, type: string, payload: unknown) {
  const sql = db();
  if (!sql) return;
  await sql`insert into order_events (order_id, type, payload) values (${orderId}, ${type}, ${sql.json((payload ?? null) as never)})`;
}

export async function listOrders(status?: OrderStatus, limit = 200): Promise<Order[]> {
  const sql = db();
  if (!sql) return [];
  const rows = status
    ? await sql<Row[]>`select * from orders where status = ${status} order by created_at desc limit ${limit}`
    : await sql<Row[]>`select * from orders order by created_at desc limit ${limit}`;
  return rows.map(map);
}
