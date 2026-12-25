import { after } from "next/server";
import { answersSchema } from "@/questionnaire/answers";
import { coachesStorageEnabled, submitAnswers } from "@/lib/server/coaches";
import { deliverNotification } from "@/lib/server/notifications";

const MAX_BODY = 400_000;
const json = (body: object, status: number) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** שליחת השאלון. Route ולא Server Action: כתובת קבועה, כך שטופס שנפתח לפני פריסה חדשה עדיין יישלח. */
export async function POST(req: Request, ctx: RouteContext<"/api/questionnaire/[token]/submit">) {
  if (!coachesStorageEnabled()) return json({ error: "המערכת אינה זמינה כרגע" }, 503);
  const raw = await req.text();
  if (raw.length > MAX_BODY) return json({ error: "התשובות ארוכות מדי" }, 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: "בקשה לא תקינה" }, 400);
  }
  const parsed = answersSchema.safeParse(body);
  if (!parsed.success) {
    return json({ error: "יש שאלות שעדיין לא נענו", fields: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))] }, 422);
  }

  try {
    const r = await submitAnswers((await ctx.params).token, parsed.data);
    if (r.result === "not-found") return json({ error: "הקישור אינו בתוקף" }, 404);
    if (r.result === "already-completed") return json({ error: "השאלון כבר נשלח" }, 409);
    // רק אחרי שהטרנזקציה נשמרה. כשל במייל לא משפיע על השמירה ומתועד בהתראה.
    after(() => deliverNotification(r.notificationId).catch((e) => console.error("[notify] unexpected", e)));
    return json({ ok: true }, 200);
  } catch (e) {
    console.error("[questionnaire] submit failed", e);
    return json({ error: "השמירה נכשלה. התשובות שמורות במכשיר, אפשר לנסות שוב." }, 500);
  }
}
