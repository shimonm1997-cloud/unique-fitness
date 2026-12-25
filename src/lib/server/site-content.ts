import "server-only";
import { createHash } from "node:crypto";
import { unstable_cache } from "next/cache";
import { defaultContent } from "@/catalog/defaults";
import { SECTION_KEYS, sectionSchemas, type SectionKey, type SiteContent } from "@/catalog/schema";
import { db } from "./db";

/**
 * תוכן האתר: ברירות מחדל מהקוד + גרסאות ערוכות מממשק הניהול (טבלת site_content).
 * כל אזור נשמר בנפרד; אזור שלא נערך או שלא עובר בדיקה — נלקח מברירת המחדל.
 * התוצאה נשמרת במטמון ומתרעננת מיד אחרי שמירה בממשק הניהול.
 */

export const SITE_CONTENT_TAG = "site-content";

export const siteContentStorageEnabled = () => db() !== null;

type Row = { key: string; data: unknown; updated_at: Date };

async function loadOverrides(): Promise<Partial<Record<SectionKey, { data: unknown; updatedAt: string }>>> {
  const sql = db();
  if (!sql) return {};
  try {
    const rows = await sql<Row[]>`select key, data, updated_at from site_content`;
    return Object.fromEntries(rows.map((r) => [r.key, { data: r.data, updatedAt: r.updated_at.toISOString() }]));
  } catch (e) {
    console.error("[site-content] load failed, using defaults", e);
    return {};
  }
}

async function build(): Promise<{ content: SiteContent; edited: Partial<Record<SectionKey, string>> }> {
  const overrides = await loadOverrides();
  const content = structuredClone(defaultContent) as SiteContent;
  const edited: Partial<Record<SectionKey, string>> = {};
  for (const key of SECTION_KEYS) {
    const o = overrides[key];
    if (!o) continue;
    const parsed = sectionSchemas[key].safeParse(o.data);
    if (parsed.success) {
      (content as Record<SectionKey, unknown>)[key] = parsed.data;
      edited[key] = o.updatedAt;
    } else {
      console.error(`[site-content] section "${key}" in DB is invalid, using default`, parsed.error.issues.slice(0, 3));
    }
  }
  return { content, edited };
}

/** מפתח המטמון תלוי בברירות המחדל: שינוי בקוד (מבנה או תוכן) לא יגיש תוכן ישן מגרסה קודמת. */
const CONTENT_VERSION = createHash("sha1").update(JSON.stringify(defaultContent)).digest("hex").slice(0, 12);
const cached = unstable_cache(build, ["site-content", CONTENT_VERSION], { tags: [SITE_CONTENT_TAG], revalidate: 3600 });

export async function getSiteContent(): Promise<SiteContent> {
  return (await cached()).content;
}

/** לממשק הניהול: התוכן + מתי כל אזור נערך (אזור שלא מופיע = ברירת מחדל). */
export async function getSiteContentForAdmin() {
  return build();
}

export async function saveSection(key: SectionKey, data: unknown) {
  const sql = db();
  if (!sql) throw new Error("NO_DB");
  await sql`
    insert into site_content (key, data, updated_at) values (${key}, ${sql.json(data as never)}, now())
    on conflict (key) do update set data = excluded.data, updated_at = now()`;
}

export async function resetSection(key: SectionKey) {
  const sql = db();
  if (!sql) throw new Error("NO_DB");
  await sql`delete from site_content where key = ${key}`;
}
