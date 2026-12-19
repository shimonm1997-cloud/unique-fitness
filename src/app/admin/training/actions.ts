"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { listPrograms, programSchema, removeProgram, trainingStorageEnabled, upsertProgram } from "@/lib/server/training";
import { startCheck, validateProgram } from "@/training/validate";

export type ActionResult = { ok: true } | { ok: false; error: string };

async function authorized() {
  return isAdminAuthorized((await headers()).get("authorization"));
}

/** שמירה רק אחרי בדיקת איכות בשרת: תוכנית עם שגיאה לא נשמרת. */
export async function saveProgram(input: unknown): Promise<ActionResult> {
  if (!(await authorized())) return { ok: false, error: "אין הרשאה" };
  if (!trainingStorageEnabled()) return { ok: false, error: "מסד הנתונים לא מחובר (DATABASE_URL). השינויים נשמרו רק בדפדפן הזה." };
  const parsed = programSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "נתוני התוכנית לא תקינים" };
  const errors = validateProgram(parsed.data).filter((i) => i.level === "error");
  if (errors.length) return { ok: false, error: `לא נשמר: ${errors.length} שגיאות בבקרת האיכות` };
  const { programs } = await listPrograms();
  const all = [...programs.filter((p) => p.id !== parsed.data.id), parsed.data];
  const clash = startCheck(all).find((i) => i.program === parsed.data.id);
  if (clash) return { ok: false, error: `לא נשמר: ${clash.message}` };
  await upsertProgram(parsed.data);
  revalidatePath("/admin/training");
  return { ok: true };
}

/** מחיקת הגרסה השמורה. בתוכנית מובנית (A/B/C) זה מחזיר אותה לברירת המחדל. */
export async function deleteProgram(id: string): Promise<ActionResult> {
  if (!(await authorized())) return { ok: false, error: "אין הרשאה" };
  if (!trainingStorageEnabled()) return { ok: false, error: "מסד הנתונים לא מחובר (DATABASE_URL)" };
  if (typeof id !== "string" || !/^[A-Z][A-Z0-9]{0,3}$/.test(id)) return { ok: false, error: "מזהה לא תקין" };
  await removeProgram(id);
  revalidatePath("/admin/training");
  return { ok: true };
}
