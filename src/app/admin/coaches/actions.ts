"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { normalizePhone } from "@/lib/format";
import { isAdmin } from "@/lib/server/admin-session";
import * as coaches from "@/lib/server/coaches";
import { sendEmail, testEmail } from "@/lib/server/email";
import { deliverNotification, markNotificationsRead } from "@/lib/server/notifications";

export type Result = { ok: true } | { ok: false; error: string; fields?: Partial<Record<"fullName" | "email" | "phone", string>> };

const coachSchema = z.object({
  fullName: z.string().trim().min(2, "נא להזין שם מלא").max(80, "שם ארוך מדי"),
  email: z.string().trim().toLowerCase().max(200).pipe(z.email("כתובת מייל לא תקינה")),
  phone: z.string().trim().max(30, "מספר טלפון לא תקין").transform((v, ctx) => {
    const p = normalizePhone(v);
    if (p) return p;
    ctx.addIssue({ code: "custom", message: "מספר טלפון לא תקין" });
    return z.NEVER;
  }),
});

/** עוטף כל פעולה: הרשאה, חיבור למסד, רענון הדשבורד ותיעוד תקלות. */
async function run(fn: () => Promise<Result>): Promise<Result> {
  if (!(await isAdmin())) return { ok: false, error: "החיבור פג. יש להיכנס מחדש." };
  if (!coaches.coachesStorageEnabled()) return { ok: false, error: "מסד הנתונים לא מחובר (DATABASE_URL)." };
  try {
    const r = await fn();
    revalidatePath("/admin/coaches", "layout");
    return r;
  } catch (e) {
    console.error("[coaches] action failed", e);
    return { ok: false, error: "הפעולה נכשלה. נסו שוב." };
  }
}

const found = (ok: boolean, error = "המאמן/ת לא נמצא/ה"): Result => (ok ? { ok: true } : { ok: false, error });

export async function saveCoach(id: string | null, input: unknown): Promise<Result> {
  return run(async () => {
    const parsed = coachSchema.safeParse(input);
    if (!parsed.success) {
      const fields = Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message]));
      return { ok: false, error: "יש פרטים שצריך לתקן", fields };
    }
    if (id === null) {
      await coaches.createCoach(parsed.data);
      return { ok: true };
    }
    return found(coaches.isUuid(id) && (await coaches.updateCoach(id, parsed.data)));
  });
}

export async function removeCoach(id: string) {
  return run(async () => found(coaches.isUuid(id) && (await coaches.deleteCoach(id))));
}

export async function reopen(id: string) {
  return run(async () => found(coaches.isUuid(id) && (await coaches.reopenQuestionnaire(id)), "השאלון כבר פתוח למילוי"));
}

export async function replaceLink(id: string) {
  return run(async () => found(coaches.isUuid(id) && (await coaches.rotateToken(id))));
}

export async function recordLinkSent(id: string, via: "whatsapp" | "copy" | "reminder") {
  return run(async () => {
    if (!coaches.isUuid(id) || !["whatsapp", "copy", "reminder"].includes(via)) return found(false);
    await coaches.markLinkSent(id, via);
    return { ok: true };
  });
}

export async function readNotifications(ids: string[] | "all") {
  return run(async () => {
    if (ids !== "all" && !(Array.isArray(ids) && ids.every(coaches.isUuid))) return found(false, "בקשה לא תקינה");
    await markNotificationsRead(ids);
    return { ok: true };
  });
}

export async function resendNotificationEmail(id: string) {
  return run(async () => {
    if (!coaches.isUuid(id)) return found(false, "בקשה לא תקינה");
    const r = await deliverNotification(id);
    return found(r.ok, r.error);
  });
}

export async function sendTestEmail() {
  return run(async () => {
    const r = await sendEmail(testEmail(), crypto.randomUUID());
    return r.ok ? { ok: true } : { ok: false, error: r.error };
  });
}
