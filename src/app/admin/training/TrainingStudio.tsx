"use client";

import { useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { FORMAT, STATIONS, nextStation, type Pattern } from "@/training/stations";
import type { Analysis, Program, ProgramRow, SetFormat } from "@/training/programs";
import { crossCheck, exerciseById, startCheck, validateProgram, type Issue } from "@/training/validate";
import { FORMAT_LABEL, PATTERN_LABEL, friendlyIssue, musclesOf, restLabel } from "@/training/labels";
import { deleteProgram, saveProgram } from "./actions";

const PATTERN_COLOR: Record<Pattern, string> = {
  squat: "#c2852c", hinge: "#b5523b", push: "#3f7cac", pull: "#3f8f6b", core: "#7d70b0", isolation: "#857d71",
};
const DRAFTS_KEY = "uf-training-drafts";
const ANALYSIS_TITLES: [keyof Analysis, string][] = [
  ["exercises", "למה נבחרו התרגילים"], ["order", "למה הסדר הזה"], ["fatigue", "ניהול עייפות"],
  ["patterns", "ארבע תבניות התנועה"], ["variety", "מניעת חזרתיות"], ["compromises", "פשרות"],
];

const ex = (id: string) => exerciseById(id)?.exercise;
const rotation = (start: number) => Array.from({ length: FORMAT.stations }, (_, i) => ((start - 1 + i) % FORMAT.stations) + 1);
const sameRows = (a: Program, b: Program) => JSON.stringify(a.rows) === JSON.stringify(b.rows);
const sameProgram = (a: Program, b: Program) => JSON.stringify(a) === JSON.stringify(b);

function readDrafts(): Record<string, Program> {
  try { return JSON.parse(localStorage.getItem(DRAFTS_KEY) ?? "{}"); } catch { return {}; }
}
function writeDrafts(d: Record<string, Program>) {
  try { localStorage.setItem(DRAFTS_KEY, JSON.stringify(d)); } catch { /* דפדפן בלי אחסון */ }
}
const subscribeDrafts = (cb: () => void) => { addEventListener("storage", cb); return () => removeEventListener("storage", cb); };
const draftsSnapshot = () => { try { return localStorage.getItem(DRAFTS_KEY) ?? "{}"; } catch { return "{}"; } };

function nextId(programs: Program[]) {
  for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") if (!programs.some((p) => p.id === c)) return c;
  return `P${programs.length + 1}`;
}

/** ברירת המחדל לפורמט כשמחליפים תרגיל: חד-צדדי → uni2, כבד → סטים עולים. */
function formatFor(exerciseId: string, current: SetFormat): SetFormat {
  const e = ex(exerciseId);
  if (!e) return current;
  if (e.unilateral) return "uni2";
  if (current === "uni2") return e.systemic >= 4 ? "ramp3" : "straight3";
  return current;
}

export function TrainingStudio({ initialPrograms, defaults, saved, storage }: {
  initialPrograms: Program[];
  defaults: Program[];
  saved: string[];
  storage: boolean;
}) {
  /** מה ששמור בשרת (או ברירת המחדל): הבסיס להשוואת "לא נשמר". */
  const [base, setBase] = useState(initialPrograms);
  const [programs, setPrograms] = useState(initialPrograms);
  const [savedIds, setSavedIds] = useState(saved);
  const [selected, setSelected] = useState(initialPrograms[0]?.id ?? "A");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  // טיוטות מביקור קודם בדפדפן הזה: מוצעות לשחזור, לא נטענות בשקט
  const draftsRaw = useSyncExternalStore(subscribeDrafts, draftsSnapshot, () => "{}");
  const pendingDrafts = useMemo(() => {
    let drafts: Record<string, Program> = {};
    try { drafts = JSON.parse(draftsRaw); } catch { /* טיוטה פגומה */ }
    return Object.values(drafts).filter((d) => { const cur = programs.find((p) => p.id === d.id); return !cur || !sameProgram(cur, d); });
  }, [draftsRaw, programs]);

  function restoreDrafts() {
    setPrograms((ps) => {
      const merged = ps.map((p) => pendingDrafts.find((d) => d.id === p.id) ?? p);
      for (const d of pendingDrafts) if (!merged.some((p) => p.id === d.id)) merged.push(d);
      return merged;
    });
  }
  function dropDrafts() {
    const drafts = readDrafts();
    for (const d of pendingDrafts) delete drafts[d.id];
    writeDrafts(drafts);
    setMessage({ ok: true, text: "הטיוטות נמחקו" });
  }

  const program = programs.find((p) => p.id === selected) ?? programs[0];
  const baseOf = (id: string) => base.find((p) => p.id === id);
  const dirty = (p: Program) => { const b = baseOf(p.id); return !b || !sameProgram(b, p); };

  const issues = useMemo(() => validateProgram(program), [program]);
  const starts = useMemo(() => startCheck(programs), [programs]);
  const repeats = useMemo(() => crossCheck(programs), [programs]);
  const errors = issues.filter((i) => i.level === "error").length + starts.filter((i) => i.program === program.id).length;

  function update(next: Program) {
    setPrograms((ps) => ps.map((p) => (p.id === next.id ? next : p)));
    const drafts = readDrafts();
    const b = baseOf(next.id);
    if (b && sameProgram(b, next)) delete drafts[next.id]; else drafts[next.id] = next;
    writeDrafts(drafts);
    setMessage(null);
  }

  const setRow = (station: number, patch: Partial<ProgramRow>) =>
    update({ ...program, rows: program.rows.map((r) => (r.station === station ? { ...r, ...patch } : r)) });

  function setStart(start: number) {
    const byStation = new Map(program.rows.map((r) => [r.station, r]));
    update({ ...program, start, rows: rotation(start).map((s) => byStation.get(s)!) });
  }

  function addProgram() {
    const used = new Set(programs.map((p) => p.start));
    const start = rotation(1).find((s) => !used.has(s)) ?? 1;
    const id = nextId(programs);
    const byStation = new Map(program.rows.map((r) => [r.station, r]));
    const empty = { exercises: [], order: [], fatigue: [], patterns: [], variety: [], compromises: [] };
    const copy: Program = { ...program, id, name: `Full Body ${id}`, focus: "", start, rows: rotation(start).map((s) => byStation.get(s)!), analysis: empty };
    setPrograms((ps) => [...ps, copy]);
    const drafts = readDrafts(); drafts[id] = copy; writeDrafts(drafts);
    setSelected(id);
    setMessage({ ok: true, text: `נוצרה תוכנית ${id} כהעתק של ${program.id}. החלף תרגילים כדי ליצור גיוון אמיתי.` });
  }

  function discard() {
    const b = baseOf(program.id);
    const drafts = readDrafts(); delete drafts[program.id]; writeDrafts(drafts);
    if (b) setPrograms((ps) => ps.map((p) => (p.id === b.id ? b : p)));
    else { setPrograms((ps) => ps.filter((p) => p.id !== program.id)); setSelected(programs[0].id); }
    setMessage(null);
  }

  function save() {
    startTransition(async () => {
      const res = await saveProgram(program);
      if (!res.ok) { setMessage({ ok: false, text: res.error }); return; }
      const drafts = readDrafts(); delete drafts[program.id]; writeDrafts(drafts);
      setBase((bs) => (bs.some((b) => b.id === program.id) ? bs.map((b) => (b.id === program.id ? program : b)) : [...bs, program]));
      setSavedIds((s) => (s.includes(program.id) ? s : [...s, program.id]));
      setMessage({ ok: true, text: `תוכנית ${program.id} נשמרה` });
    });
  }

  function resetOrDelete() {
    const def = defaults.find((d) => d.id === program.id);
    const label = def ? `להחזיר את ${program.id} לברירת המחדל?` : `למחוק את תוכנית ${program.id}?`;
    if (!window.confirm(label)) return;
    startTransition(async () => {
      if (savedIds.includes(program.id)) {
        const res = await deleteProgram(program.id);
        if (!res.ok) { setMessage({ ok: false, text: res.error }); return; }
      }
      const drafts = readDrafts(); delete drafts[program.id]; writeDrafts(drafts);
      setSavedIds((s) => s.filter((x) => x !== program.id));
      if (def) {
        setBase((bs) => bs.map((b) => (b.id === def.id ? def : b)));
        setPrograms((ps) => ps.map((p) => (p.id === def.id ? def : p)));
      } else {
        setBase((bs) => bs.filter((b) => b.id !== program.id));
        setPrograms((ps) => ps.filter((p) => p.id !== program.id));
        setSelected(programs[0].id);
      }
      setMessage({ ok: true, text: def ? `${program.id} הוחזרה לברירת המחדל` : `${program.id} נמחקה` });
    });
  }

  const def = defaults.find((d) => d.id === program.id);
  const analysisStale = !def || !sameRows(def, program) || def.start !== program.start;
  const pairIssue = (a: number) => {
    const key = `${a}→${nextStation(a)}:`;
    const hit = issues.filter((i) => i.message.startsWith(key));
    return hit.some((i) => i.level === "error") ? "error" : hit.length ? "warning" : null;
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-black">תוכניות אימון</h1>
          <p className="mt-1 text-sm text-mute">10 תחנות · 5.5 דק׳ לתחנה · 40 שנ׳ עבודה / 60 שנ׳ מנוחה. בקרת האיכות רצה על כל שינוי.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => window.print()} className="min-h-11 rounded-full border border-bone/15 px-4 text-sm hover:border-bone/40">הדפסה</button>
          <button type="button" onClick={addProgram} className="min-h-11 rounded-full border border-gold px-4 text-sm text-gold-hi hover:bg-gold/10">תוכנית חדשה</button>
        </div>
      </div>

      {!storage && (
        <p className="mt-4 rounded-xl border border-gold/40 bg-gold/10 p-3 text-sm print:hidden">
          מסד הנתונים לא מחובר (DATABASE_URL), ולכן שינויים נשמרים רק כטיוטה בדפדפן הזה. כדי לשמור לכל המכשירים: לחבר מסד ולהריץ את <code dir="ltr">db/schema.sql</code>.
        </p>
      )}

      {pendingDrafts.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-bone/15 bg-coal p-3 text-sm print:hidden">
          <span>נמצאו בדפדפן הזה שינויים שלא נשמרו: {pendingDrafts.map((d) => d.id).join(", ")}</span>
          <button type="button" onClick={restoreDrafts} className="min-h-11 rounded-full border border-gold px-4 text-gold-hi">שחזור</button>
          <button type="button" onClick={dropDrafts} className="min-h-11 rounded-full border border-bone/15 px-4">מחיקה</button>
        </div>
      )}

      <div role="tablist" aria-label="תוכניות" className="mt-6 flex flex-wrap gap-2 print:hidden">
        {programs.map((p) => {
          const errs = validateProgram(p).filter((i) => i.level === "error").length + starts.filter((i) => i.program === p.id).length;
          return (
            <button key={p.id} type="button" role="tab" aria-selected={p.id === program.id} onClick={() => { setSelected(p.id); setMessage(null); }}
              className={`min-h-11 rounded-xl border px-4 text-start ${p.id === program.id ? "border-gold bg-gold/10" : "border-bone/15 hover:border-bone/40"}`}>
              <span className="font-bold">{p.name}</span>
              <span className="ms-2 text-xs text-mute">פתיחה {p.start}</span>
              {dirty(p) && <span className="ms-2 text-xs text-gold-hi">● לא נשמר</span>}
              {errs > 0 && <span className="ms-2 text-xs text-red-400">{errs === 1 ? "שגיאה אחת" : `${errs} שגיאות`}</span>}
            </button>
          );
        })}
      </div>

      <section className="mt-6 grid gap-4 rounded-2xl border border-bone/10 bg-coal p-4 md:grid-cols-[1fr_2fr_auto] print:hidden">
        <label className="grid gap-1 text-sm">
          <span className="text-mute">שם</span>
          <input id="prog-name" value={program.name} maxLength={60} onChange={(e) => update({ ...program, name: e.target.value })}
            className="min-h-11 rounded-lg border border-bone/15 bg-ink px-3 text-base" />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="text-mute">דגש התוכנית</span>
          <input id="prog-focus" value={program.focus} maxLength={200} onChange={(e) => update({ ...program, focus: e.target.value })}
            className="min-h-11 rounded-lg border border-bone/15 bg-ink px-3 text-base" />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="text-mute">תחנת פתיחה</span>
          <select id="prog-start" value={program.start} onChange={(e) => setStart(Number(e.target.value))}
            className="min-h-11 rounded-lg border border-bone/15 bg-ink px-3 text-base">
            {rotation(1).map((s) => {
              const other = programs.find((p) => p.id !== program.id && p.start === s);
              return <option key={s} value={s}>{s}{other ? ` (תפוסה ע״י ${other.id})` : ""}</option>;
            })}
          </select>
        </label>
      </section>

      {/* מפת הסבב: התחנות בסדר מתחנת הפתיחה, גובה הפס = עומס מערכתי, סימון בין תחנות = בעיה בשכנות */}
      <section className="mt-4 print:hidden" aria-label="מפת סבב ועייפות">
        <ol className="grid grid-cols-5 gap-1 md:grid-cols-10">
          {program.rows.map((r) => {
            const e = ex(r.exercise);
            const pi = pairIssue(r.station);
            return (
              <li key={r.station} className="relative rounded-lg p-2 text-xs leading-tight text-white" style={{ background: e ? PATTERN_COLOR[e.pattern] : "#555" }}>
                <span className="block font-num text-base">{r.station}{r.station === program.start ? " · פתיחה" : ""}</span>
                <span className="line-clamp-2 min-h-8">{e?.name ?? "?"}</span>
                <span className="mt-1 flex gap-0.5" aria-label={`עומס מערכתי ${e?.systemic ?? 0} מתוך 5`}>
                  {[1, 2, 3, 4, 5].map((n) => <i key={n} className={`h-1.5 flex-1 rounded-full ${n <= (e?.systemic ?? 0) ? "bg-white" : "bg-white/25"}`} />)}
                </span>
                {pi && (
                  <span title={`בעיה במעבר ${r.station}→${nextStation(r.station)}`}
                    className={`absolute -start-2 top-1/2 z-10 grid size-4 -translate-y-1/2 place-items-center rounded-full text-[10px] font-bold ${pi === "error" ? "bg-red-500" : "bg-gold text-ink"}`}>!</span>
                )}
              </li>
            );
          })}
        </ol>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-mute">
          {(Object.keys(PATTERN_LABEL) as Pattern[]).map((p) => (
            <span key={p}><i className="me-1 inline-block size-2.5 rounded-sm align-middle" style={{ background: PATTERN_COLOR[p] }} />{PATTERN_LABEL[p]}</span>
          ))}
          <span>פסים: עומס מערכתי 1–5 · ! בין תחנות: בעיה במעבר</span>
        </p>
      </section>

      <div className="mt-6 grid gap-6 2xl:grid-cols-[minmax(0,1fr)_340px] print:block">
        <div className="overflow-x-auto rounded-2xl border border-bone/10 print:hidden">
          <table className="w-full min-w-[1100px] text-sm">
            <thead className="bg-coal text-mute">
              <tr>{["#", "תרגיל", "שרירים / תבנית", "סטים", "חזרות ב-40 שנ׳", "RIR", "מנוחה", "הערות מקצועיות"].map((h) => <th key={h} className="p-3 text-start font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {program.rows.map((r) => {
                const st = STATIONS[r.station - 1];
                const e = ex(r.exercise);
                return (
                  <tr key={r.station} className={`border-t border-bone/5 align-top ${r.station === program.start ? "bg-gold/5" : ""}`}>
                    <td className="p-3">
                      <span className="font-num text-xl text-gold-hi">{r.station}</span>
                    </td>
                    <td className="min-w-[280px] p-3">
                      <span className="mb-1 block text-xs text-mute">{st.name}</span>
                      <select id={`ex-${program.id}-${r.station}`} value={r.exercise} aria-label={`תרגיל בתחנה ${r.station}`}
                        onChange={(ev) => setRow(r.station, { exercise: ev.target.value, format: formatFor(ev.target.value, r.format) })}
                        className="min-h-11 w-full rounded-lg border border-bone/15 bg-ink px-2 text-base font-bold">
                        {st.zones
                          ? (["A", "B"] as const).map((z) => (
                              <optgroup key={z} label={`אזור ${z === "A" ? "א׳" : "ב׳"}: ${st.zones![z]}`}>
                                {st.exercises.filter((x) => x.zone === z && !x.unconfirmed && x.id !== "s5-cable").map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                              </optgroup>
                            ))
                          : st.exercises.filter((x) => !x.unconfirmed).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                      </select>
                      {e?.notes && <span className="mt-1 block text-xs text-mute">{e.notes}</span>}
                    </td>
                    <td className="min-w-[110px] p-3">
                      {e && <span className="inline-block rounded-full px-2 py-0.5 text-xs font-bold text-white" style={{ background: PATTERN_COLOR[e.pattern] }}>{PATTERN_LABEL[e.pattern]}</span>}
                      <span className="mt-1 block text-xs">{e ? musclesOf(e) : ""}</span>
                    </td>
                    <td className="p-3">
                      <select id={`fmt-${program.id}-${r.station}`} value={r.format} disabled={e?.unilateral} aria-label={`סטים בתחנה ${r.station}`}
                        onChange={(ev) => setRow(r.station, { format: ev.target.value as SetFormat })}
                        className="min-h-11 rounded-lg border border-bone/15 bg-ink px-2 text-base disabled:opacity-70">
                        {(e?.unilateral ? ["uni2"] : ["straight3", "ramp3"]).map((f) => <option key={f} value={f}>{FORMAT_LABEL[f as SetFormat]}</option>)}
                      </select>
                    </td>
                    <td className="p-3">
                      <input id={`reps-${program.id}-${r.station}`} value={r.reps} maxLength={40} aria-label={`חזרות בתחנה ${r.station}`} dir="auto"
                        onChange={(ev) => setRow(r.station, { reps: ev.target.value })} className="min-h-11 w-36 rounded-lg border border-bone/15 bg-ink px-2 text-base" />
                    </td>
                    <td className="p-3">
                      <input id={`rir-${program.id}-${r.station}`} value={r.rir} maxLength={40} aria-label={`RIR בתחנה ${r.station}`} dir="auto"
                        onChange={(ev) => setRow(r.station, { rir: ev.target.value })} className="min-h-11 w-24 rounded-lg border border-bone/15 bg-ink px-2 text-base" />
                    </td>
                    <td className="p-3 text-xs text-mute">{restLabel(r)}</td>
                    <td className="p-3">
                      <textarea id={`notes-${program.id}-${r.station}`} value={r.notes} maxLength={600} rows={3} aria-label={`הערות בתחנה ${r.station}`}
                        onChange={(ev) => setRow(r.station, { notes: ev.target.value })} className="w-full min-w-[220px] rounded-lg border border-bone/15 bg-ink p-2 text-base leading-snug" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <aside className="order-first grid content-start gap-4 md:grid-cols-3 2xl:order-none 2xl:grid-cols-1 print:hidden">
          <div className="rounded-2xl border border-bone/10 bg-coal p-4">
            <h2 className="font-bold">בקרת איכות: {program.id}</h2>
            <QcList issues={[...issues, ...starts.filter((i) => i.program === program.id)]} />
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={save} disabled={pending || errors > 0 || !dirty(program)}
                className="min-h-11 rounded-full bg-gold px-5 font-bold text-ink disabled:cursor-not-allowed disabled:opacity-40">
                {pending ? "שומר…" : "שמירה"}
              </button>
              {dirty(program) && <button type="button" onClick={discard} className="min-h-11 rounded-full border border-bone/15 px-4 text-sm">ביטול שינויים</button>}
              {(savedIds.includes(program.id) || !def) && (
                <button type="button" onClick={resetOrDelete} disabled={pending} className="min-h-11 rounded-full border border-red-400/40 px-4 text-sm text-red-300">
                  {def ? "החזרה לברירת מחדל" : "מחיקה"}
                </button>
              )}
            </div>
            {errors > 0 && <p className="mt-2 text-xs text-mute">שמירה חסומה עד לתיקון השגיאות.</p>}
            {message && <p role="status" className={`mt-3 text-sm ${message.ok ? "text-green-400" : "text-red-300"}`}>{message.text}</p>}
          </div>

          <div className="rounded-2xl border border-bone/10 bg-coal p-4">
            <h2 className="font-bold">בדיקה רוחבית בין התוכניות</h2>
            <p className="mt-2 text-sm">תחנות פתיחה: {programs.map((p) => `${p.id}=${p.start}`).join(" · ")} {starts.length ? "" : "✓"}</p>
            {starts.map((i, n) => <p key={n} className="text-sm text-red-300">{i.program}: {i.message}</p>)}
            <ul className="mt-2 grid gap-1 text-sm">
              {repeats.length === 0 && <li className="text-mute">אין תרגיל זהה באותה תחנה</li>}
              {repeats.map((r) => (
                <li key={r.station} className={r.programs.includes(program.id) ? "" : "text-mute"}>
                  תחנה {r.station}: {ex(r.exercise)?.name} <span className="text-mute">({r.programs.join(", ")})</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-mute">חזרה מותרת כשיש לה סיבה מקצועית (מכונה עם אפשרות אחת, התקדמות בעומס). לבדוק שאין חזרה מיותרת.</p>
          </div>

          <details className="rounded-2xl border border-bone/10 bg-coal p-4">
            <summary className="cursor-pointer font-bold">ניתוח מקצועי</summary>
            {analysisStale && <p className="mt-2 text-xs text-gold-hi">התוכנית שונתה או חדשה: הניתוח הכתוב לא מתאר אותה. הבקרה האוטומטית מעודכנת.</p>}
            {ANALYSIS_TITLES.map(([k, t]) => program.analysis[k].length > 0 && (
              <div key={k} className="mt-3">
                <h3 className="text-sm font-bold">{t}</h3>
                <ul className="mt-1 list-disc ps-5 text-sm text-mute">{program.analysis[k].map((x, i) => <li key={i}>{x}</li>)}</ul>
              </div>
            ))}
          </details>
        </aside>

        <PrintView program={program} />
      </div>
    </div>
  );
}

function QcList({ issues }: { issues: Issue[] }) {
  const checks = ["סדר סבב מתחנת הפתיחה", "ציוד, אזורים וזמן", "Squat · Hinge · Push · Pull", "עייפות בתחנות סמוכות (כולל 10→1)"];
  return (
    <ul className="mt-2 grid gap-1 text-sm">
      {issues.length === 0 && checks.map((c) => <li key={c}>✓ {c}</li>)}
      {issues.map((i, n) => (
        <li key={n} className={i.level === "error" ? "text-red-300" : "text-gold-hi"}>
          {i.level === "error" ? "✗ שגיאה" : "! אזהרה"}: {friendlyIssue(i.message)}
        </li>
      ))}
      {issues.length > 0 && issues.every((i) => i.level === "warning") && <li className="text-xs text-mute">אין שגיאות. אזהרה דורשת נימוק מקצועי, לא בהכרח שינוי.</li>}
    </ul>
  );
}

/** גיליון נקי להדפסה ולתלייה בסטודיו. */
function PrintView({ program }: { program: Program }) {
  return (
    <div className="hidden text-black print:block">
      <h1 className="text-2xl font-black">{program.name}</h1>
      <p className="text-sm">{program.focus} · מתחילים בתחנה {program.start} · 40 שנ׳ עבודה / 60 שנ׳ מנוחה</p>
      <table className="mt-3 w-full border-collapse text-[11px]">
        <thead>
          <tr>{["#", "תחנה", "תרגיל", "שרירים", "תבנית", "סטים", "חזרות", "RIR", "מנוחה", "הערות"].map((h) => <th key={h} className="border border-black/40 p-1 text-start">{h}</th>)}</tr>
        </thead>
        <tbody>
          {program.rows.map((r) => {
            const e = ex(r.exercise);
            const st = STATIONS[r.station - 1];
            return (
              <tr key={r.station}>
                <td className="border border-black/40 p-1 font-bold">{r.station}</td>
                <td className="border border-black/40 p-1">{st.name}{e?.zone && st.zones ? ` (אזור ${e.zone === "A" ? "א׳" : "ב׳"})` : ""}</td>
                <td className="border border-black/40 p-1 font-bold">{e?.name}</td>
                <td className="border border-black/40 p-1">{e ? musclesOf(e) : ""}</td>
                <td className="border border-black/40 p-1">{e ? PATTERN_LABEL[e.pattern] : ""}</td>
                <td className="whitespace-nowrap border border-black/40 p-1">{FORMAT_LABEL[r.format]}</td>
                <td className="whitespace-nowrap border border-black/40 p-1" dir="auto">{r.reps}</td>
                <td className="whitespace-nowrap border border-black/40 p-1" dir="auto">{r.rir}</td>
                <td className="border border-black/40 p-1">{restLabel(r)}</td>
                <td className="border border-black/40 p-1">{r.notes}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
