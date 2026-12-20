import "server-only";
import { z } from "zod";
import { db } from "./db";
import { PROGRAMS, type Program } from "@/training/programs";
import { FORMAT } from "@/training/stations";

const lines = z.array(z.string().max(600)).max(12);

export const programSchema = z.object({
  id: z.string().regex(/^[A-Z][A-Z0-9]{0,3}$/),
  name: z.string().trim().min(1).max(60),
  focus: z.string().trim().max(200),
  start: z.number().int().min(1).max(FORMAT.stations),
  rows: z
    .array(
      z.object({
        station: z.number().int().min(1).max(FORMAT.stations),
        exercise: z.string().max(60),
        format: z.enum(["straight3", "ramp3", "uni2"]),
        reps: z.string().trim().max(40),
        rir: z.string().trim().max(40),
        notes: z.string().trim().max(600),
      }),
    )
    .length(FORMAT.stations),
  analysis: z.object({ exercises: lines, order: lines, fatigue: lines, patterns: lines, variety: lines, compromises: lines }),
});

export const trainingStorageEnabled = () => db() !== null;

/**
 * תוכניות ברירת המחדל מהקוד, ועליהן מה ששמור במסד (דריסה לפי id, ותוכניות חדשות).
 * בלי מסד: רק ברירות המחדל.
 */
export async function listPrograms(): Promise<{ programs: Program[]; saved: string[] }> {
  const sql = db();
  if (!sql) return { programs: PROGRAMS, saved: [] };
  const rows = await sql<{ id: string; data: unknown }[]>`select id, data from training_programs order by id`;
  const stored = new Map<string, Program>();
  for (const r of rows) {
    const parsed = programSchema.safeParse(r.data);
    if (parsed.success) stored.set(r.id, parsed.data);
  }
  const programs = PROGRAMS.map((p) => stored.get(p.id) ?? p);
  for (const [id, p] of stored) if (!PROGRAMS.some((d) => d.id === id)) programs.push(p);
  return { programs, saved: [...stored.keys()] };
}

export async function upsertProgram(p: Program) {
  const sql = db();
  if (!sql) throw new Error("no-db");
  await sql`insert into training_programs (id, data) values (${p.id}, ${sql.json(p as never)})
    on conflict (id) do update set data = excluded.data, updated_at = now()`;
}

export async function removeProgram(id: string) {
  const sql = db();
  if (!sql) throw new Error("no-db");
  await sql`delete from training_programs where id = ${id}`;
}
