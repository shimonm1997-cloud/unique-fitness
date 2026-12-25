import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { after, connection } from "next/server";
import { isAdmin } from "@/lib/server/admin-session";
import { appUrl } from "@/lib/server/app-url";
import { coachesStorageEnabled, countCompletedToday, listCoaches } from "@/lib/server/coaches";
import { emailConfig } from "@/lib/server/email";
import { listNotifications, retryUnsentEmails } from "@/lib/server/notifications";
import { displayPhone, formatDate, formatDateTime } from "@/lib/format";
import { AdminNav } from "../AdminNav";
import { CoachesBoard, type CoachView } from "./CoachesBoard";
import { EmailStatusBar } from "./EmailStatusBar";
import { NotificationsBell } from "./NotificationsBell";

export const metadata: Metadata = { title: "צוות ושאלונים", robots: { index: false, follow: false } };

export default async function CoachesDashboard() {
  await connection();
  if (!(await isAdmin())) redirect("/admin/login");

  if (!coachesStorageEnabled()) {
    return (
      <main id="main" className="mx-auto max-w-[1280px] p-4 md:p-8">
        <AdminNav current="coaches" />
        <h1 className="display text-5xl text-white">צוות ושאלונים</h1>
        <p className="mt-6 max-w-xl border-r-2 border-gold bg-coal p-5 leading-relaxed">מסד הנתונים עדיין לא מחובר, ולכן אי אפשר להוסיף מאמנים. יש להגדיר <code dir="ltr">DATABASE_URL</code> ב-Vercel ולפרוס מחדש.</p>
      </main>
    );
  }

  const [coaches, today, notifications] = await Promise.all([listCoaches(), countCompletedToday(), listNotifications()]);
  if (notifications.unsent > 0) after(() => retryUnsentEmails().catch((e) => console.error("[notify] retry failed", e)));

  const base = appUrl();
  const total = coaches.length;
  const completed = coaches.filter((c) => c.status === "completed").length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  const view: CoachView[] = coaches.map((c) => ({
    id: c.id,
    fullName: c.fullName,
    email: c.email,
    phone: c.phone,
    phoneLabel: displayPhone(c.phone),
    link: `${base}/q/${c.token}`,
    status: c.status,
    round: c.round,
    created: formatDate(c.createdAt),
    createdAt: c.createdAt.getTime(),
    sent: c.linkSentAt && formatDateTime(c.linkSentAt),
    sentVia: c.linkSentVia,
    reminded: c.lastReminderAt && formatDateTime(c.lastReminderAt),
    opened: c.openedAt && formatDateTime(c.openedAt),
    submitted: c.submittedAt && formatDateTime(c.submittedAt),
    submittedAt: c.submittedAt?.getTime() ?? null,
  }));
  const config = emailConfig();

  const stats = [
    { label: "מאמנים", value: total },
    { label: "הושלמו", value: completed },
    { label: "ממתינים", value: total - completed },
    { label: "הושלמו היום", value: today },
  ];

  return (
    <main id="main" className="mx-auto max-w-[1280px] p-4 pb-16 md:p-8">
      <AdminNav current="coaches">
        <NotificationsBell
          unread={notifications.unread}
          items={notifications.items.map((n) => ({
            id: n.id,
            coachId: n.coachId,
            coachName: n.coachName,
            when: formatDateTime(n.createdAt),
            read: n.readAt !== null,
            emailStatus: n.emailStatus,
            emailSent: n.emailSentAt && formatDateTime(n.emailSentAt),
            emailError: n.emailError,
          }))}
        />
      </AdminNav>

      <section aria-label="תמונת מצב" className="grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4 lg:grid-cols-[repeat(4,1fr)_1.6fr]">
        {stats.map((s) => (
          <div key={s.label} className="bg-coal p-5">
            <p className="text-mute">{s.label}</p>
            <p className="mt-2 font-num text-5xl font-bold tabular-nums text-white">{s.value}</p>
          </div>
        ))}
        <div className="col-span-2 bg-coal p-5 md:col-span-4 lg:col-span-1">
          <p className="text-mute">אחוז השלמה</p>
          <p className="mt-2 font-num text-5xl font-bold tabular-nums text-gold-hi" dir="ltr" style={{ textAlign: "right" }}>{percent}%</p>
          <div className="mt-4 h-1.5 bg-line" aria-hidden="true"><div className="h-full bg-gold transition-[width] duration-700" style={{ width: `${percent}%` }} /></div>
        </div>
      </section>

      <EmailStatusBar to={config.ok ? config.to : null} error={config.ok ? null : config.error} unsent={notifications.unsent} />
      <CoachesBoard coaches={view} />
    </main>
  );
}
