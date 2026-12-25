// מריץ את db/schema.sql (אידמפוטנטי). רץ אוטומטית לפני כל build; בלי מסד מוגדר – מדלג.
import { readFile } from "node:fs/promises";
import postgres from "postgres";

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) {
  console.log("[migrate] DATABASE_URL is not set – skipping");
} else {
  const sql = postgres(url, { max: 1, prepare: false, connect_timeout: 15, onnotice: () => {} });
  try {
    const schema = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8");
    await sql.begin(async (tx) => {
      await tx`select pg_advisory_xact_lock(727001)`;
      await tx.unsafe(schema);
    });
    console.log("[migrate] schema is up to date");
  } catch (e) {
    // לא מפילים את ה-build: אתר המכירות עובד גם בלי מסד.
    console.error("[migrate] FAILED – the coaches area will not work until this is fixed:", e.message);
    if (process.argv.includes("--strict")) process.exitCode = 1;
  } finally {
    await sql.end({ timeout: 5 });
  }
}
