import "server-only";
import { randomBytes } from "node:crypto";
import { answersSchema, type Answers } from "@/questionnaire/answers";
import { db } from "./db";

/** מאמנים, שאלונים והתראות. כל הפונקציות מניחות שהקורא כבר בדק הרשאה. */

export const coachesStorageEnabled = () => db() !== null;

function requireDb() {
  const sql = db();
  if (!sql) throw new Error("DATABASE_URL is not configured");
  return sql;
}

const newToken = () => randomBytes(32).toString("base64url");
const isToken = (t: unknown): t is string => typeof t === "string" && /^[\w-]{43}$/.test(t);
export const isUuid = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);

export type EmailStatus = "pending" | "sending" | "sent" | "failed";

export type CoachRow = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  token: string;
  createdAt: Date;
  linkSentAt: Date | null;
  linkSentVia: "whatsapp" | "copy" | null;
  lastReminderAt: Date | null;
  round: number;
  status: "pending" | "completed";
  openedAt: Date | null;
  submittedAt: Date | null;
};

/** כל המאמנים עם מצב הסבב האחרון. */
export async function listCoaches(): Promise<CoachRow[]> {
  const sql = requireDb();
  return sql<CoachRow[]>`
    select c.id, c.full_name as "fullName", c.email, c.phone, c.token, c.created_at as "createdAt",
           c.link_sent_at as "linkSentAt", c.link_sent_via as "linkSentVia", c.last_reminder_at as "lastReminderAt",
           q.round, q.status, q.opened_at as "openedAt", q.submitted_at as "submittedAt"
    from coaches c
    join lateral (select * from questionnaires where coach_id = c.id order by round desc limit 1) q on true
    order by c.created_at desc`;
}

/** מספר השאלונים שהושלמו היום לפי שעון ישראל. */
export async function countCompletedToday(): Promise<number> {
  const sql = requireDb();
  const [r] = await sql<{ n: number }[]>`
    select count(*)::int as n from questionnaires
    where status = 'completed'
      and (submitted_at at time zone 'Asia/Jerusalem')::date = (now() at time zone 'Asia/Jerusalem')::date`;
  return r.n;
}

export type CoachInput = { fullName: string; email: string; phone: string };

export async function createCoach(input: CoachInput): Promise<string> {
  const sql = requireDb();
  return sql.begin(async (tx) => {
    const [c] = await tx<{ id: string }[]>`
      insert into coaches (full_name, email, phone, token)
      values (${input.fullName}, ${input.email}, ${input.phone}, ${newToken()}) returning id`;
    await tx`insert into questionnaires (coach_id) values (${c.id})`;
    return c.id;
  });
}

export async function updateCoach(id: string, input: CoachInput): Promise<boolean> {
  const r = await requireDb()`
    update coaches set full_name = ${input.fullName}, email = ${input.email}, phone = ${input.phone} where id = ${id}`;
  return r.count > 0;
}

export async function deleteCoach(id: string): Promise<boolean> {
  return (await requireDb()`delete from coaches where id = ${id}`).count > 0;
}

/** קישור חדש; הקישור הקודם מפסיק לעבוד מיד. */
export async function rotateToken(id: string): Promise<boolean> {
  const r = await requireDb()`
    update coaches set token = ${newToken()}, link_sent_at = null, link_sent_via = null, last_reminder_at = null where id = ${id}`;
  return r.count > 0;
}

export async function markLinkSent(id: string, via: "whatsapp" | "copy" | "reminder") {
  const sql = requireDb();
  if (via === "reminder") await sql`update coaches set last_reminder_at = now() where id = ${id}`;
  // העתקה חוזרת לא דורסת שליחה בוואטסאפ שכבר תועדה.
  else if (via === "copy") await sql`update coaches set link_sent_at = now(), link_sent_via = 'copy' where id = ${id} and link_sent_at is null`;
  else await sql`update coaches set link_sent_at = now(), link_sent_via = 'whatsapp' where id = ${id}`;
}

/** פותח סבב מילוי חדש. false אם כבר יש סבב פתוח. התשובות הקודמות נשמרות בסבב הקודם. */
export async function reopenQuestionnaire(coachId: string): Promise<boolean> {
  return requireDb().begin(async (tx) => {
    const [c] = await tx`select id from coaches where id = ${coachId} for update`;
    if (!c) return false;
    const r = await tx`
      insert into questionnaires (coach_id, round)
      select coach_id, max(round) + 1 from questionnaires where coach_id = ${coachId}
      group by coach_id having bool_and(status = 'completed')`;
    if (r.count > 0) await tx`update coaches set link_sent_at = null, link_sent_via = null, last_reminder_at = null where id = ${coachId}`;
    return r.count > 0;
  });
}

export type Submission = { questionnaireId: string; round: number; submittedAt: Date; answers: Answers };
type SubmissionRow = Omit<Submission, "answers"> & { answers: unknown };

function parseSubmission(r: SubmissionRow): Submission[] {
  const parsed = answersSchema.safeParse(r.answers);
  if (!parsed.success) {
    console.error(`[coaches] stored answers of questionnaire ${r.questionnaireId} are invalid`);
    return [];
  }
  return [{ ...r, answers: parsed.data }];
}

/** פרטי מאמן/ת + כל הסבבים שהושלמו, מהחדש לישן. */
export async function getCoach(id: string): Promise<{ coach: CoachRow; submissions: Submission[] } | null> {
  if (!isUuid(id)) return null;
  const sql = requireDb();
  const coach = (await listCoaches()).find((c) => c.id === id.toLowerCase());
  if (!coach) return null;
  const rows = await sql<SubmissionRow[]>`
    select id as "questionnaireId", round, submitted_at as "submittedAt", answers
    from questionnaires where coach_id = ${id} and status = 'completed' order by round desc`;
  return { coach, submissions: rows.flatMap(parseSubmission) };
}

/** לדוח המרוכז: ההגשה האחרונה של כל מאמן/ת. */
export async function latestSubmissions(): Promise<Map<string, Submission>> {
  const rows = await requireDb()<(SubmissionRow & { coachId: string })[]>`
    select distinct on (coach_id) coach_id as "coachId", id as "questionnaireId", round, submitted_at as "submittedAt", answers
    from questionnaires where status = 'completed' order by coach_id, round desc`;
  return new Map(rows.flatMap((r) => parseSubmission(r).map((s) => [r.coachId, s] as const)));
}

// ===== צד המאמן/ת: הגישה היחידה היא דרך הטוקן =====

export type CoachForm = {
  fullName: string;
  questionnaireId: string;
  status: "pending" | "completed";
  /** בסבב שנפתח מחדש: התשובות הקודמות, כנקודת התחלה לעריכה. */
  previous: Answers | null;
};

export async function getFormByToken(token: string): Promise<CoachForm | null> {
  if (!isToken(token)) return null;
  const sql = requireDb();
  const [row] = await sql<{ fullName: string; questionnaireId: string; status: "pending" | "completed"; previous: unknown }[]>`
    select c.full_name as "fullName", q.id as "questionnaireId", q.status,
           (select p.answers from questionnaires p
            where q.status = 'pending' and p.coach_id = c.id and p.status = 'completed' order by p.round desc limit 1) as previous
    from coaches c
    join lateral (select * from questionnaires where coach_id = c.id order by round desc limit 1) q on true
    where c.token = ${token}`;
  if (!row) return null;
  const prev = answersSchema.safeParse(row.previous);
  return { ...row, previous: prev.success ? prev.data : null };
}

export async function markOpened(token: string) {
  if (!isToken(token)) return;
  await requireDb()`
    update questionnaires q set opened_at = now() from coaches c
    where c.token = ${token} and q.coach_id = c.id and q.status = 'pending' and q.opened_at is null`;
}

export type SubmitResult = { result: "saved"; notificationId: string } | { result: "already-completed" } | { result: "not-found" };

/**
 * שומר את התשובות ויוצר את ההתראה באותה טרנזקציה. התנאי status='pending' ב-update הוא שמונע שליחה כפולה,
 * גם כששתי בקשות מגיעות במקביל.
 */
export async function submitAnswers(token: string, answers: Answers): Promise<SubmitResult> {
  if (!isToken(token)) return { result: "not-found" };
  const sql = requireDb();
  return sql.begin(async (tx): Promise<SubmitResult> => {
    const [coach] = await tx<{ id: string }[]>`select id from coaches where token = ${token}`;
    if (!coach) return { result: "not-found" };
    const [q] = await tx<{ id: string }[]>`
      update questionnaires
      set status = 'completed', answers = ${tx.json(answers)}, submitted_at = now(), opened_at = coalesce(opened_at, now())
      where coach_id = ${coach.id} and status = 'pending' returning id`;
    if (!q) return { result: "already-completed" };
    const [n] = await tx<{ id: string }[]>`
      insert into notifications (coach_id, questionnaire_id) values (${coach.id}, ${q.id}) returning id`;
    return { result: "saved", notificationId: n.id };
  });
}
