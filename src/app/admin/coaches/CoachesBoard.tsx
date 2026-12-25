"use client";
import { useMemo, useRef, useState, useTransition } from "react";
import { recordLinkSent, removeCoach, reopen, replaceLink, type Result } from "./actions";
import { CoachDialog } from "./CoachDialog";
import { inviteText, reminderText, whatsappTo } from "./messages";
import { btn } from "./styles";
import { Dialog, Icon, StatusBadge } from "./ui";

export type CoachView = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  phoneLabel: string;
  link: string;
  status: "pending" | "completed";
  round: number;
  created: string;
  createdAt: number;
  sent: string | null;
  sentVia: "whatsapp" | "copy" | null;
  reminded: string | null;
  opened: string | null;
  submitted: string | null;
  submittedAt: number | null;
};

type Filter = "all" | "pending" | "completed";
type Sort = "created" | "submitted-desc" | "submitted-asc" | "name";
type Confirm = { kind: "delete" | "reopen" | "replace"; coach: CoachView };

const confirms = {
  delete: {
    title: "מחיקת מאמן",
    body: (n: string) => `כל הפרטים והתשובות של ${n} יימחקו לצמיתות, והקישור יפסיק לעבוד. אי אפשר לשחזר.`,
    action: "מחיקה לצמיתות",
    run: removeCoach,
    done: "המאמן נמחק",
  },
  reopen: {
    title: "פתיחת השאלון מחדש",
    body: (n: string) => `אותו קישור אישי ייפתח שוב למילוי, עם התשובות הקודמות של ${n} כנקודת התחלה. התשובות שכבר נשלחו נשמרות וניתן לצפות בהן.`,
    action: "פתיחה מחדש",
    run: reopen,
    done: "השאלון פתוח למילוי",
  },
  replace: {
    title: "החלפת הקישור",
    body: (n: string) => `ייווצר ל${n} קישור חדש, והקישור הנוכחי יפסיק לעבוד מיד.`,
    action: "יצירת קישור חדש",
    run: replaceLink,
    done: "נוצר קישור חדש",
  },
} as const;

export function CoachesBoard({ coaches }: { coaches: CoachView[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("created");
  const [editing, setEditing] = useState<CoachView | "new" | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const notify = (text: string) => {
    setToast(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 3500);
  };

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = coaches.filter((c) => (filter === "all" || c.status === filter) && c.fullName.toLowerCase().includes(q));
    // מי שעדיין לא השלים/ה תמיד בסוף במיון לפי תאריך השלמה.
    const bySubmitted = (dir: 1 | -1) => (a: CoachView, b: CoachView) =>
      a.submittedAt === null || b.submittedAt === null ? Number(a.submittedAt === null) - Number(b.submittedAt === null) : dir * (a.submittedAt - b.submittedAt);
    if (sort === "name") list.sort((a, b) => a.fullName.localeCompare(b.fullName, "he"));
    if (sort === "created") list.sort((a, b) => b.createdAt - a.createdAt);
    if (sort === "submitted-desc") list.sort(bySubmitted(-1));
    if (sort === "submitted-asc") list.sort(bySubmitted(1));
    return list;
  }, [coaches, query, filter, sort]);

  const record = (c: CoachView, via: "whatsapp" | "copy" | "reminder") =>
    start(async () => {
      const r = await recordLinkSent(c.id, via);
      if (!r.ok) notify(r.error);
    });

  async function copy(c: CoachView) {
    try {
      await navigator.clipboard.writeText(c.link);
    } catch {
      window.prompt("העתקת הקישור:", c.link);
    }
    notify(`הקישור של ${c.fullName} הועתק`);
    if (c.status === "pending") record(c, "copy");
  }

  const runConfirm = () => {
    if (!confirm) return;
    const def = confirms[confirm.kind];
    start(async () => {
      const r: Result = await def.run(confirm.coach.id);
      if (!r.ok) return setConfirmError(r.error);
      setConfirm(null);
      notify(def.done);
    });
  };

  const actions = (c: CoachView) => (
    <Actions c={c} onCopy={() => copy(c)} onRecord={(via) => record(c, via)} onEdit={() => setEditing(c)} onConfirm={(kind) => { setConfirmError(null); setConfirm({ kind, coach: c }); }} />
  );

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "כולם" },
    { id: "pending", label: "עדיין לא מילאו" },
    { id: "completed", label: "הושלמו" },
  ];
  const field = "h-11 border border-line bg-coal px-3 focus:border-gold focus:outline-none!";

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="display text-5xl text-white">צוות ושאלונים</h1>
        <div className="flex flex-wrap gap-2">
          {coaches.length > 0 && (
            <>
              <a className={btn.ghost} href="/admin/coaches/export?format=xlsx" download><Icon name="download" />דוח Excel</a>
              <a className={btn.ghost} href="/admin/coaches/export?format=csv" download>CSV</a>
            </>
          )}
          <button type="button" className={btn.gold} onClick={() => setEditing("new")}><Icon name="plus" />מאמן חדש</button>
        </div>
      </div>

      {coaches.length === 0 ? (
        <div className="mt-6 border border-dashed border-line px-6 py-16 text-center">
          <p className="text-lg">עדיין אין מאמנים במערכת.</p>
          <p className="mt-2 text-mute">מוסיפים מאמן, ונוצר לו קישור אישי לשליחה.</p>
          <button type="button" className={`${btn.gold} mt-6`} onClick={() => setEditing("new")}><Icon name="plus" />הוספת המאמן הראשון</button>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap gap-3">
            <label className="relative min-w-56 flex-1 md:max-w-xs">
              <span className="sr-only">חיפוש לפי שם</span>
              <Icon name="search" className="pointer-events-none absolute right-3 top-3 size-5 text-mute" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="חיפוש לפי שם" className={`${field} w-full pr-11`} />
            </label>
            <div role="group" aria-label="סינון לפי סטטוס" className="flex border border-line">
              {filters.map((f) => (
                <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className={`h-11 px-4 transition-colors ${filter === f.id ? "bg-gold font-bold text-ink" : "hover:text-gold-hi"}`}>{f.label}</button>
              ))}
            </div>
            <label>
              <span className="sr-only">מיון</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={field}>
                <option value="created">נוספו לאחרונה</option>
                <option value="submitted-desc">תאריך השלמה: מהחדש לישן</option>
                <option value="submitted-asc">תאריך השלמה: מהישן לחדש</option>
                <option value="name">שם</option>
              </select>
            </label>
          </div>

          {rows.length === 0 ? (
            <p className="mt-6 border border-line px-6 py-12 text-center text-mute">אין מאמנים שמתאימים לסינון.</p>
          ) : (
            <>
              <table className="mt-5 hidden w-full border border-line text-right lg:table">
                <thead className="bg-coal text-sm text-mute">
                  <tr>
                    {["מאמן", "פרטי קשר", "נוצר", "קישור", "סטטוס", "הושלם"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}
                    <th scope="col" className="px-4 py-3"><span className="sr-only">פעולות</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((c) => (
                    <tr key={c.id} className="align-middle transition-colors hover:bg-coal/60">
                      <th scope="row" className="px-4 py-4 text-base font-bold"><a href={`/admin/coaches/${c.id}`} className="hover:text-gold-hi">{c.fullName}</a></th>
                      <td className="px-4 py-4 text-sm"><Contact c={c} /></td>
                      <td className="px-4 py-4 text-sm tabular-nums">{c.created}</td>
                      <td className="px-4 py-4 text-sm"><Sent c={c} /></td>
                      <td className="px-4 py-4"><StatusBadge status={c.status} opened={Boolean(c.opened)} /></td>
                      <td className="px-4 py-4 text-sm tabular-nums">{c.submitted ?? <span className="text-mute">טרם</span>}</td>
                      <td className="px-4 py-4">{actions(c)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <ul className="mt-5 grid gap-3 md:grid-cols-2 lg:hidden">
                {rows.map((c) => (
                  <li key={c.id} className={`border border-line border-r-2 bg-coal p-4 ${c.status === "completed" ? "border-r-gold" : "border-r-bone/40"}`}>
                    <div className="flex items-start justify-between gap-3">
                      <a href={`/admin/coaches/${c.id}`} className="min-w-0 break-words text-xl font-bold">{c.fullName}</a>
                      <StatusBadge status={c.status} opened={Boolean(c.opened)} />
                    </div>
                    <div className="mt-2 text-sm"><Contact c={c} /></div>
                    <dl className="mt-3 space-y-1 text-sm">
                      <div className="flex gap-2"><dt className="text-mute">נוצר:</dt><dd>{c.created}</dd></div>
                      <div className="flex gap-2"><dt className="text-mute">קישור:</dt><dd><Sent c={c} /></dd></div>
                      {c.submitted && <div className="flex gap-2"><dt className="text-mute">הושלם:</dt><dd>{c.submitted}</dd></div>}
                    </dl>
                    <div className="mt-4">{actions(c)}</div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}

      {editing && (
        <CoachDialog
          coach={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            notify(editing === "new" ? "המאמן נוסף והקישור האישי מוכן" : "הפרטים נשמרו");
            setEditing(null);
          }}
        />
      )}
      {confirm && (
        <Dialog title={confirms[confirm.kind].title} onClose={() => setConfirm(null)}>
          <p className="mt-4 leading-relaxed text-bone/90">{confirms[confirm.kind].body(confirm.coach.fullName)}</p>
          {confirmError && <p role="alert" className="mt-4 text-[#ff9b8a]">{confirmError}</p>}
          <div className="mt-6 flex gap-3">
            <button type="button" disabled={pending} onClick={runConfirm} className={confirm.kind === "delete" ? btn.danger : btn.gold}>{confirms[confirm.kind].action}</button>
            <button type="button" onClick={() => setConfirm(null)} className={btn.ghost}>ביטול</button>
          </div>
        </Dialog>
      )}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center">
        {toast && <p key={toast} className="animate-rise bg-bone px-5 py-3 font-bold text-ink shadow-2xl">{toast}</p>}
      </div>
    </section>
  );
}

function Contact({ c }: { c: CoachView }) {
  return (
    <>
      <a href={`mailto:${c.email}`} className="block break-all hover:text-gold-hi"><bdi dir="ltr">{c.email}</bdi></a>
      <a href={`tel:+${c.phone}`} className="mt-0.5 block text-mute hover:text-gold-hi"><bdi dir="ltr">{c.phoneLabel}</bdi></a>
    </>
  );
}

function Sent({ c }: { c: CoachView }) {
  if (!c.sent && !c.reminded) return <span className="text-mute">טרם נשלח</span>;
  return (
    <span className="tabular-nums">
      {c.sent && <>{c.sentVia === "whatsapp" ? "וואטסאפ" : "הועתק"} {c.sent}</>}
      {c.reminded && <span className="block text-mute">תזכורת {c.reminded}</span>}
    </span>
  );
}

function Actions({ c, onCopy, onRecord, onEdit, onConfirm }: { c: CoachView; onCopy: () => void; onRecord: (via: "whatsapp" | "reminder") => void; onEdit: () => void; onConfirm: (kind: Confirm["kind"]) => void }) {
  const done = c.status === "completed";
  const icon = `${btn.ghost} w-11 px-0`;
  const menu = useRef<HTMLDivElement>(null);
  const item = "block w-full px-4 py-3 text-right hover:bg-gold/10 hover:text-gold-hi";
  const pick = (fn: () => void) => () => {
    menu.current?.hidePopover();
    fn();
  };
  const place = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const m = menu.current;
    if (!m) return;
    const below = r.bottom + 260 < window.innerHeight;
    m.style.top = below ? `${r.bottom + 6}px` : "auto";
    m.style.bottom = below ? "auto" : `${window.innerHeight - r.top + 6}px`;
    m.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - 232))}px`;
  };
  return (
    <div className="flex items-center gap-2 lg:justify-end">
      {(done || c.round > 1) && <a href={`/admin/coaches/${c.id}`} className={`${btn.ghost} flex-1 whitespace-nowrap lg:flex-none`}>צפייה בתשובות</a>}
      {!done && (
        <a href={whatsappTo(c.phone, reminderText(c.fullName, c.link))} target="_blank" rel="noopener noreferrer" onClick={() => onRecord("reminder")} className={`${btn.ghost} flex-1 whitespace-nowrap lg:flex-none`}>תזכורת</a>
      )}
      <button type="button" onClick={onCopy} className={icon} title="העתק קישור" aria-label={`העתק קישור של ${c.fullName}`}><Icon name="copy" /></button>
      {done ? (
        <button type="button" disabled className={icon} title="השאלון הושלם" aria-label="שלח בוואטסאפ (השאלון הושלם)"><Icon name="whatsapp" /></button>
      ) : (
        <a href={whatsappTo(c.phone, inviteText(c.fullName, c.link))} target="_blank" rel="noopener noreferrer" onClick={() => onRecord("whatsapp")} className={icon} title="שלח בוואטסאפ" aria-label={`שלח בוואטסאפ ל${c.fullName}`}><Icon name="whatsapp" /></a>
      )}
      <button type="button" popoverTarget={`menu-${c.id}`} onClick={place} className={icon} title="פעולות נוספות" aria-label={`פעולות נוספות עבור ${c.fullName}`}><Icon name="more" /></button>
      <div ref={menu} id={`menu-${c.id}`} popover="auto" className="fixed inset-auto m-0 w-56 border border-line bg-graphite py-1 text-bone shadow-2xl">
        <button type="button" className={item} onClick={pick(onEdit)}>עריכת פרטים</button>
        {done && <button type="button" className={item} onClick={pick(() => onConfirm("reopen"))}>פתיחת השאלון מחדש</button>}
        <button type="button" className={item} onClick={pick(() => onConfirm("replace"))}>החלפת קישור</button>
        <button type="button" className={`${item} text-[#ff9b8a]`} onClick={pick(() => onConfirm("delete"))}>מחיקה</button>
      </div>
    </div>
  );
}
