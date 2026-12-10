import "server-only";
import postgres from "postgres";

let sql: ReturnType<typeof postgres> | null = null;

/** מחזיר חיבור למסד, או null אם DATABASE_URL לא הוגדר. */
export function db() {
  if (!process.env.DATABASE_URL) return null;
  sql ??= postgres(process.env.DATABASE_URL, { max: 5, idle_timeout: 20, prepare: false });
  return sql;
}
