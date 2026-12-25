import "server-only";
import { createHash } from "node:crypto";
import { formatDateTime } from "@/lib/format";

/** שליחת מיילים דרך Resend (REST). המפתח נקרא רק כאן, בשרת. */

type Config = { ok: true; key: string; from: string; to: string } | { ok: false; error: string };

export function emailConfig(): Config {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.COACH_NOTIFY_EMAIL;
  if (!key) return { ok: false, error: "שירות המייל לא מוגדר (חסר RESEND_API_KEY)" };
  if (!to) return { ok: false, error: "לא הוגדרה כתובת לקבלת התראות (חסר COACH_NOTIFY_EMAIL)" };
  // onboarding@resend.dev עובד בלי אימות דומיין, אבל רק לכתובת שאיתה נרשמו ל-Resend.
  return { ok: true, key, to, from: process.env.RESEND_FROM || "UNIQUE FITNESS <onboarding@resend.dev>" };
}

export type EmailMessage = { subject: string; html: string; text: string };
export type SendResult = { ok: true; id: string } | { ok: false; error: string; retryable: boolean };

/** idempotencyKey: ‏Resend לא ישלח פעמיים את אותה הודעה עם אותו מפתח, גם אם התשובה לניסיון הראשון אבדה. */
export async function sendEmail(message: EmailMessage, idempotencyKey: string): Promise<SendResult> {
  const config = emailConfig();
  if (!config.ok) return { ok: false, error: config.error, retryable: false };
  const body = JSON.stringify({ from: config.from, to: [config.to], ...message });
  try {
    const res = await fetch(`${process.env.RESEND_BASE_URL || "https://api.resend.com"}/emails`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `${idempotencyKey}-${createHash("sha256").update(body).digest("hex").slice(0, 16)}`,
      },
      body,
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => null)) as { id?: string; message?: string } | null;
    if (res.ok && data?.id) return { ok: true, id: data.id };
    return {
      ok: false,
      error: `Resend ${res.status}: ${(data?.message ?? "תשובה לא צפויה").slice(0, 400)}`,
      retryable: res.status === 429 || res.status >= 500,
    };
  } catch (e) {
    return { ok: false, error: `אין תקשורת עם Resend: ${e instanceof Error ? e.message : "שגיאה"}`, retryable: true };
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function layout(body: string) {
  return `<!doctype html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#0e0d0b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" dir="rtl" style="background:#0e0d0b"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" dir="rtl" style="max-width:560px;background:#171512;border:1px solid #34302a;border-top:3px solid #c2852c;font-family:Arial,Helvetica,sans-serif;color:#f3ede3;text-align:right">
<tr><td style="padding:28px 32px 0;font-size:20px;font-weight:bold;letter-spacing:3px;color:#dca457" dir="ltr" align="right">UNIQUE FITNESS</td></tr>
<tr><td style="padding:20px 32px 36px;font-size:16px;line-height:1.7">${body}</td></tr>
</table></td></tr></table></body></html>`;
}

export function completionEmail(p: { coachName: string; coachEmail: string; submittedAt: Date; url: string }): EmailMessage {
  const when = formatDateTime(p.submittedAt);
  const row = (label: string, value: string, ltr = false) =>
    `<tr><td style="padding:10px 0;border-bottom:1px solid #34302a;color:#a69e92;font-size:14px;width:130px">${label}</td><td style="padding:10px 0;border-bottom:1px solid #34302a;color:#f3ede3;font-weight:bold"><span${ltr ? ' dir="ltr"' : ""}>${esc(value)}</span></td></tr>`;
  return {
    subject: "שאלון מאמן חדש הושלם – UNIQUE FITNESS",
    html: layout(`
<p style="margin:0 0 12px">שלום,</p>
<p style="margin:0 0 24px">מאמן חדש סיים למלא את השאלון האישי של צוות UNIQUE FITNESS.</p>
<p style="margin:0 0 4px;color:#dca457;font-weight:bold">פרטי המאמן:</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" dir="rtl" style="margin:0 0 24px">
${row("שם המאמן", p.coachName)}${row("כתובת המייל", p.coachEmail, true)}${row("תאריך ושעת השליחה", when)}
</table>
<p style="margin:0 0 28px">השאלון הושלם בהצלחה וכל התשובות נשמרו במערכת.</p>
<a href="${esc(p.url)}" style="display:inline-block;background:#c2852c;color:#0e0d0b;font-weight:bold;text-decoration:none;padding:14px 28px">לצפייה בתשובות המלאות לחץ כאן</a>
<p style="margin:24px 0 0;color:#a69e92;font-size:13px">הצפייה דורשת כניסה לאזור הניהול.</p>`),
    text: `שלום,

מאמן חדש סיים למלא את השאלון האישי של צוות UNIQUE FITNESS.

פרטי המאמן:
שם המאמן: ${p.coachName}
כתובת המייל: ${p.coachEmail}
תאריך ושעת השליחה: ${when}

השאלון הושלם בהצלחה וכל התשובות נשמרו במערכת.

לצפייה בתשובות המלאות: ${p.url}`,
  };
}

export function testEmail(): EmailMessage {
  return {
    subject: "בדיקת התראות – UNIQUE FITNESS",
    html: layout(`<p style="margin:0">זו הודעת בדיקה מדשבורד הצוות. אם קיבלת אותה, התראות על שאלונים שהושלמו יגיעו לכתובת הזו.</p>`),
    text: "זו הודעת בדיקה מדשבורד הצוות. אם קיבלת אותה, התראות על שאלונים שהושלמו יגיעו לכתובת הזו.",
  };
}
