import "server-only";
import postgres from "postgres";

let sql: ReturnType<typeof postgres> | null = null;

/** מחזיר חיבור למסד, או null אם DATABASE_URL (או POSTGRES_URL, כפי ש-Supabase מגדיר ב-Vercel) לא הוגדר. */
export function db() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) return null;
  sql ??= postgres(url, { max: 5, idle_timeout: 20, prepare: false });
  return sql;
}
