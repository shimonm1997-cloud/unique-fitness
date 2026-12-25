import "server-only";
import { db } from "./db";
import { appUrl } from "./app-url";
import type { EmailStatus } from "./coaches";
import { completionEmail, emailConfig, sendEmail } from "./email";

/** התראות על השלמת שאלון: רשימה לדשבורד ושליחת המייל. */

export type NotificationRow = {
  id: string;
  coachId: string;
  coachName: string;
  createdAt: Date;
  readAt: Date | null;
  emailStatus: EmailStatus;
  emailSentAt: Date | null;
  emailError: string | null;
};

const MAX_AUTO_ATTEMPTS = 6;

export async function listNotifications(): Promise<{ items: NotificationRow[]; unread: number; unsent: number }> {
  const sql = db();
  if (!sql) return { items: [], unread: 0, unsent: 0 };
  const [items, [counts]] = await Promise.all([
    sql<NotificationRow[]>`
      select n.id, n.coach_id as "coachId", c.full_name as "coachName", n.created_at as "createdAt", n.read_at as "readAt",
             n.email_status as "emailStatus", n.email_sent_at as "emailSentAt", n.email_error as "emailError"
      from notifications n join coaches c on c.id = n.coach_id
      order by n.created_at desc limit 50`,
    sql<{ unread: number; unsent: number }[]>`
      select count(*) filter (where read_at is null)::int as unread,
             count(*) filter (where email_status in ('pending', 'failed'))::int as unsent
      from notifications`,
  ]);
  return { items: [...items], ...counts };
}

export async function markNotificationsRead(ids: string[] | "all") {
  const sql = db();
  if (!sql) return;
  if (ids === "all") await sql`update notifications set read_at = now() where read_at is null`;
  else await sql`update notifications set read_at = now() where read_at is null and id = any(${ids}::uuid[])`;
}

export async function markCoachNotificationsRead(coachId: string) {
  const sql = db();
  if (sql) await sql`update notifications set read_at = now() where read_at is null and coach_id = ${coachId}`;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * שולח את המייל של התראה אחת. ה-update הראשון "תופס" את ההתראה, כך ששני תהליכים לא ישלחו אותה יחד;
 * התראה שכבר נשלחה לא נתפסת שוב. תפיסה שנתקעה (השרת נפל באמצע) משתחררת אחרי 2 דקות.
 */
export async function deliverNotification(id: string): Promise<{ ok: boolean; error?: string }> {
  const sql = db();
  if (!sql) return { ok: false, error: "מסד הנתונים לא מחובר" };

  const config = emailConfig();
  if (!config.ok) {
    await sql`update notifications set email_error = ${config.error} where id = ${id} and email_status in ('pending', 'failed')`;
    console.error(`[notify] ${id}: ${config.error}`);
    return { ok: false, error: config.error };
  }

  const [n] = await sql<{ coachId: string; coachName: string; coachEmail: string; submittedAt: Date }[]>`
    update notifications n
    set email_status = 'sending', email_attempts = email_attempts + 1, email_attempt_at = now()
    from coaches c, questionnaires q
    where n.id = ${id} and c.id = n.coach_id and q.id = n.questionnaire_id
      and (n.email_status in ('pending', 'failed') or (n.email_status = 'sending' and n.email_attempt_at < now() - interval '2 minutes'))
    returning n.coach_id as "coachId", c.full_name as "coachName", c.email as "coachEmail", q.submitted_at as "submittedAt"`;
  if (!n) return { ok: false, error: "המייל כבר נשלח או נמצא בשליחה" };

  const message = completionEmail({ ...n, url: `${appUrl()}/admin/coaches/${n.coachId}` });
  let result = await sendEmail(message, id);
  for (const delay of [1000, 4000]) {
    if (result.ok || !result.retryable) break;
    await wait(delay);
    result = await sendEmail(message, id);
  }

  if (result.ok) {
    await sql`update notifications set email_status = 'sent', email_sent_at = now(), email_provider_id = ${result.id}, email_error = null where id = ${id}`;
    return { ok: true };
  }
  await sql`update notifications set email_status = 'failed', email_error = ${result.error} where id = ${id}`;
  console.error(`[notify] ${id}: email failed: ${result.error}`);
  return { ok: false, error: result.error };
}

/** ניסיון חוזר אוטומטי למיילים שלא יצאו; רץ ברקע כשהדשבורד נפתח. */
export async function retryUnsentEmails() {
  const sql = db();
  if (!sql || !emailConfig().ok) return;
  const rows = await sql<{ id: string }[]>`
    select id from notifications
    where email_attempts < ${MAX_AUTO_ATTEMPTS}
      and (email_status = 'pending' and created_at < now() - interval '1 minute'
        or email_status in ('failed', 'sending') and email_attempt_at < now() - interval '10 minutes')
    order by created_at limit 10`;
  for (const r of rows) await deliverNotification(r.id);
}
