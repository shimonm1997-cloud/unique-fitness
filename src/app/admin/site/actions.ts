"use server";

import { headers } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { SECTION_KEYS, sectionSchemas, type SectionKey } from "@/catalog/schema";
import { getSiteContentForAdmin, resetSection, saveSection, siteContentStorageEnabled, SITE_CONTENT_TAG } from "@/lib/server/site-content";

export type FieldError = { path: string; message: string };
export type SaveResult = { ok: true; updatedAt: string } | { ok: false; error: string; fields?: FieldError[] };

async function authorized() {
  return isAdminAuthorized((await headers()).get("authorization"));
}

const isKey = (k: unknown): k is SectionKey => typeof k === "string" && (SECTION_KEYS as string[]).includes(k);

function refresh() {
  revalidateTag(SITE_CONTENT_TAG, { expire: 0 });
  revalidatePath("/", "layout");
}

/** שמירת אזור אחד, רק אחרי בדיקת תקינות בשרת. */
export async function saveSiteSection(key: unknown, data: unknown): Promise<SaveResult> {
  if (!(await authorized())) return { ok: false, error: "אין הרשאה" };
  if (!isKey(key)) return { ok: false, error: "אזור לא מוכר" };
  if (!siteContentStorageEnabled()) return { ok: false, error: "מסד הנתונים לא מחובר (DATABASE_URL). אי אפשר לשמור שינויים." };

  const parsed = sectionSchemas[key].safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: "יש שדות שצריך לתקן",
      fields: parsed.error.issues.slice(0, 20).map((i) => ({ path: i.path.join("."), message: i.message })),
    };
  }

  // בדיקות בין אזורים: מבצע שמפנה למסלול שלא קיים.
  if (key === "promotions") {
    const { content } = await getSiteContentForAdmin();
    const ids = new Set(content.plans.map((p) => p.id));
    const bad = (parsed.data as { planIds: string[]; label: string }[]).flatMap((p) => p.planIds.filter((id) => !ids.has(id)).map((id) => `${p.label}: ${id}`));
    if (bad.length) return { ok: false, error: `מבצע מפנה למסלול שלא קיים: ${bad.join(", ")}` };
  }

  await saveSection(key, parsed.data);
  refresh();
  return { ok: true, updatedAt: new Date().toISOString() };
}

/** מחזיר אזור לברירת המחדל שבקוד. */
export async function resetSiteSection(key: unknown): Promise<SaveResult> {
  if (!(await authorized())) return { ok: false, error: "אין הרשאה" };
  if (!isKey(key)) return { ok: false, error: "אזור לא מוכר" };
  if (!siteContentStorageEnabled()) return { ok: false, error: "מסד הנתונים לא מחובר (DATABASE_URL)." };
  await resetSection(key);
  refresh();
  return { ok: true, updatedAt: "" };
}
