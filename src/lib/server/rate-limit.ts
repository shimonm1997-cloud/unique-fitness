import "server-only";
/** הגבלת קצב בסיסית בזיכרון (לכל instance). בפרודקשן עם כמה instances — מומלץ Upstash/Redis. */
const hits = new Map<string, { n: number; reset: number }>();
export function rateLimit(key: string, limit = 8, windowMs = 10 * 60_000): boolean {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.reset < now) { hits.set(key, { n: 1, reset: now + windowMs }); return true; }
  h.n++;
  return h.n <= limit;
}
