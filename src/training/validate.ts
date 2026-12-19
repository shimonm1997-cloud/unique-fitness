/**
 * בקרת איכות אוטומטית לתוכניות: סדר תחנות, ישימות ציוד, זמן, תבניות תנועה,
 * עייפות בתחנות סמוכות (כולל 10→1) וחזרתיות בין תוכניות.
 */
import { FORMAT, STATIONS, nextStation, type Exercise, type Pattern, type Region } from "./stations";
import type { Program, SetFormat } from "./programs";

export type Issue = { level: "error" | "warning"; program: string; message: string };

const SECONDS: Record<SetFormat, number> = {
  straight3: 3 * (FORMAT.workSec + FORMAT.restSec),
  ramp3: 3 * (FORMAT.workSec + FORMAT.restSec),
  uni2: 2 * (2 * FORMAT.workSec + FORMAT.restSec),
};
const STATION_SEC = FORMAT.minutesPerStation * 60;
const MIN_TRANSITION_SEC = 20;

export const exerciseById = (id: string): { exercise: Exercise; station: number } | undefined => {
  for (const s of STATIONS) {
    const exercise = s.exercises.find((e) => e.id === id);
    if (exercise) return { exercise, station: s.number };
  }
};

/** תרגיל מקומי "כבד" על אזור: 3. סכום של 5 ומעלה בשתי תחנות סמוכות: אזהרה. */
function adjacency(program: Program, a: Exercise, b: Exercise, sa: number, sb: number): Issue[] {
  const out: Issue[] = [];
  const pair = `${sa}→${sb}`;
  if (a.systemic >= 4 && b.systemic >= 4) out.push({ level: "error", program: program.id, message: `${pair}: שני תרגילים בעומס מערכתי גבוה ברצף` });
  else if (a.systemic + b.systemic > 7) out.push({ level: "error", program: program.id, message: `${pair}: עומס מערכתי מצטבר ${a.systemic + b.systemic} > 7` });
  for (const r of new Set([...Object.keys(a.local), ...Object.keys(b.local)]) as Set<Region>) {
    const la = a.local[r] ?? 0, lb = b.local[r] ?? 0;
    if (la === 3 && lb === 3) out.push({ level: "error", program: program.id, message: `${pair}: עומס מקסימלי על ${r} בשתי תחנות ברצף` });
    else if (la + lb >= 5) out.push({ level: "warning", program: program.id, message: `${pair}: עומס מקומי מצטבר על ${r} (${la}+${lb})` });
  }
  if ((a.local.erectors ?? 0) >= 2 && (b.local.erectors ?? 0) >= 2) out.push({ level: "error", program: program.id, message: `${pair}: זוקפי גב עמוסים בשתי תחנות ברצף` });
  return out;
}

export function validateProgram(program: Program): Issue[] {
  const issues: Issue[] = [];
  const err = (message: string) => issues.push({ level: "error", program: program.id, message });
  const rows = program.rows;

  if (rows.length !== FORMAT.stations) err(`נדרשות ${FORMAT.stations} תחנות, יש ${rows.length}`);
  if (rows[0]?.station !== program.start) err(`השורה הראשונה חייבת להיות תחנת הפתיחה ${program.start}`);
  // סדר סבב בלבד: כל שורה היא התחנה הבאה במעגל, בלי קפיצה ובלי חזרה לאחור
  rows.forEach((r, i) => {
    const expected = ((program.start - 1 + i) % FORMAT.stations) + 1;
    if (r.station !== expected) err(`שורה ${i + 1}: תחנה ${r.station} במקום ${expected}`);
  });

  const resolved = rows.map((r) => {
    const found = exerciseById(r.exercise);
    if (!found) { err(`תחנה ${r.station}: תרגיל לא קיים "${r.exercise}"`); return undefined; }
    if (found.station !== r.station) err(`תחנה ${r.station}: "${found.exercise.name}" שייך לתחנה ${found.station}`);
    if (found.exercise.unconfirmed) err(`תחנה ${r.station}: "${found.exercise.name}" לא אושר ביכולות המכשיר`);
    if (found.exercise.unilateral && r.format !== "uni2") err(`תחנה ${r.station}: תרגיל חד-צדדי חייב פורמט uni2`);
    if (!found.exercise.unilateral && r.format === "uni2") err(`תחנה ${r.station}: פורמט uni2 לתרגיל דו-צדדי`);
    if (STATION_SEC - SECONDS[r.format] < MIN_TRANSITION_SEC) err(`תחנה ${r.station}: לא נשאר זמן מעבר`);
    if (found.exercise.systemic >= 4 && r.format !== "ramp3") issues.push({ level: "warning", program: program.id, message: `תחנה ${r.station}: תרגיל כבד בלי סטים עולים` });
    return found.exercise;
  });

  const need: Pattern[] = ["squat", "hinge", "push", "pull"];
  for (const p of need) if (!resolved.some((e) => e?.pattern === p)) err(`חסרה תבנית ${p}`);
  const count = (p: Pattern) => resolved.filter((e) => e?.pattern === p).length;
  if (count("push") < 2) issues.push({ level: "warning", program: program.id, message: "פחות מ-2 תחנות לחיצה" });
  if (count("pull") < 2) issues.push({ level: "warning", program: program.id, message: "פחות מ-2 תחנות משיכה" });

  // תחנות 5 ו-6 חולקות פולי זהה
  const at = (n: number) => { const i = rows.findIndex((r) => r.station === n); return i < 0 ? undefined : resolved[i]; };
  if (at(5)?.zone === "B" && at(6)) issues.push({ level: "warning", program: program.id, message: "פולי בתחנה 5 וגם בתחנה 6: לוודא שאין כפילות שריר" });

  // הטבעת כולה, כולל 10→1
  for (let n = 1; n <= FORMAT.stations; n++) {
    const a = at(n), b = at(nextStation(n));
    if (a && b) issues.push(...adjacency(program, a, b, n, nextStation(n)));
  }
  return issues;
}

/** כל תוכנית צריכה להתחיל בתחנה אחרת. מסמן את כל התוכניות שחולקות תחנת פתיחה. */
export function startCheck(programs: Program[]): Issue[] {
  const out: Issue[] = [];
  for (const p of programs) {
    const others = programs.filter((o) => o.id !== p.id && o.start === p.start).map((o) => o.id);
    if (others.length) out.push({ level: "error", program: p.id, message: `תחנת פתיחה ${p.start} משותפת עם ${others.join(", ")}` });
  }
  return out;
}

/** חזרתיות בין תוכניות: תרגיל זהה בדיוק באותה תחנה. */
export function crossCheck(programs: Program[]): { station: number; exercise: string; programs: string[] }[] {
  const out: { station: number; exercise: string; programs: string[] }[] = [];
  for (let s = 1; s <= FORMAT.stations; s++) {
    const byEx = new Map<string, string[]>();
    for (const p of programs) {
      const row = p.rows.find((r) => r.station === s);
      if (row) byEx.set(row.exercise, [...(byEx.get(row.exercise) ?? []), p.id]);
    }
    for (const [exercise, ids] of byEx) if (ids.length > 1) out.push({ station: s, exercise, programs: ids });
  }
  return out;
}
