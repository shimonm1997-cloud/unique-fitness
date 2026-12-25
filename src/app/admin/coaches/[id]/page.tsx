import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { questions } from "@/questionnaire/questions";
import { answerView } from "@/questionnaire/answers";
import { isAdmin } from "@/lib/server/admin-session";
import { coachesStorageEnabled, getCoach } from "@/lib/server/coaches";
import { markCoachNotificationsRead } from "@/lib/server/notifications";
import { displayPhone, formatDate, formatDateTime } from "@/lib/format";
import { AdminNav } from "../../AdminNav";
import { btn } from "../styles";
import { Icon, StatusBadge } from "../ui";
import { PrintButton } from "./PrintButton";

export const metadata: Metadata = { title: "תשובות מאמן", robots: { index: false, follow: false } };

export default async function CoachPage({ params, searchParams }: PageProps<"/admin/coaches/[id]">) {
  await connection();
  if (!(await isAdmin())) redirect("/admin/login");
  const { id } = await params;
  const data = coachesStorageEnabled() ? await getCoach(id) : null;
  if (!data) notFound();
  const { coach, submissions } = data;
  const round = Number((await searchParams).round);
  const current = submissions.find((s) => s.round === round) ?? submissions[0];
  if (current) await markCoachNotificationsRead(coach.id);

  const facts: [string, React.ReactNode][] = [
    ["מייל", <a key="m" href={`mailto:${coach.email}`} className="hover:text-gold-hi"><bdi dir="ltr">{coach.email}</bdi></a>],
    ["טלפון", <a key="t" href={`tel:+${coach.phone}`} className="hover:text-gold-hi"><bdi dir="ltr">{displayPhone(coach.phone)}</bdi></a>],
    ["נוצר", formatDate(coach.createdAt)],
    ["הושלם", current ? formatDateTime(current.submittedAt) : "טרם"],
  ];

  return (
    <main id="main" className="mx-auto max-w-4xl p-4 pb-16 md:p-8 print:max-w-none print:p-0">
      <AdminNav current="coaches" />
      <Link href="/admin/coaches" className="inline-flex min-h-11 items-center text-gold-hi hover:underline print:hidden">חזרה לכל הצוות</Link>

      <header className="mt-2">
        <p className="hidden font-num text-lg font-bold tracking-widest print:block" dir="ltr">UNIQUE FITNESS</p>
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="display break-words text-6xl text-white md:text-7xl print:text-5xl print:text-black">{coach.fullName}</h1>
          <span className="print:hidden"><StatusBadge status={coach.status} opened={Boolean(coach.openedAt)} /></span>
        </div>
        <dl className="mt-6 grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-4 print:border-neutral-300 print:bg-neutral-300">
          {facts.map(([k, v]) => (
            <div key={k} className="min-w-0 bg-coal px-4 py-3 print:bg-white">
              <dt className="text-sm text-mute print:text-neutral-600">{k}</dt>
              <dd className="mt-1 break-words">{v}</dd>
            </div>
          ))}
        </dl>
      </header>

      {current ? (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-3 print:hidden">
            <a href={`/admin/coaches/${coach.id}/pdf?round=${current.round}`} download className={btn.gold}><Icon name="download" />הורדת PDF</a>
            <PrintButton />
            {submissions.length > 1 && (
              <nav aria-label="סבבי מילוי" className="flex flex-wrap gap-x-4 text-sm">
                {submissions.map((s) => (
                  <a key={s.round} href={`?round=${s.round}`} aria-current={s === current ? "page" : undefined} className={`flex min-h-11 items-center ${s === current ? "font-bold text-gold-hi" : "text-bone/80 hover:text-gold-hi"}`}>
                    סבב {s.round} ({formatDate(s.submittedAt)})
                  </a>
                ))}
              </nav>
            )}
          </div>
          {coach.status === "pending" && <p className="mt-5 border-r-2 border-gold bg-coal p-4 print:hidden">השאלון פתוח כרגע למילוי מחדש. אלה התשובות מסבב {current.round}.</p>}
          <ol className="mt-10 space-y-10 print:mt-6 print:space-y-6">
            {questions.map((q, i) => {
              const a = answerView(q, current.answers);
              return (
                <li key={q.id} className="grid gap-x-6 md:grid-cols-[4rem_1fr] print:grid-cols-[2.5rem_1fr]">
                  <span className="outline-gold font-num text-6xl font-bold leading-none print:text-3xl" aria-hidden="true">{i + 1}</span>
                  <div className="min-w-0">
                    <div className="print:break-inside-avoid print:break-after-avoid">
                      <h2 className="mt-3 text-2xl font-bold text-gold-hi md:mt-0 print:mt-0 print:text-lg print:text-black">{q.title}</h2>
                      <p className="mt-2 leading-relaxed text-bone/75 print:text-sm print:text-neutral-600">{q.text}</p>
                    </div>
                    <div className="mt-4 border-r-2 border-gold bg-coal p-5 text-lg leading-relaxed text-white print:bg-white print:py-1 print:text-base print:text-black">
                      {a.choices.length > 0 && <ul className="list-inside list-disc marker:text-gold">{a.choices.map((c) => <li key={c}>{c}</li>)}</ul>}
                      {a.text && <p className={`whitespace-pre-wrap break-words text-right [unicode-bidi:plaintext] ${a.choices.length ? "mt-3" : ""}`}>{a.text}</p>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      ) : (
        <p className="mt-10 border border-dashed border-line px-6 py-14 text-center text-lg">
          השאלון עדיין לא הושלם.
          <span className="mt-2 block text-base text-mute">{coach.openedAt ? `הקישור נפתח ב-${formatDateTime(coach.openedAt)}.` : "הקישור עוד לא נפתח."}</span>
        </p>
      )}
    </main>
  );
}
