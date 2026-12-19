import { PROGRAMS } from "../src/training/programs";
import { crossCheck, exerciseById, startCheck, validateProgram } from "../src/training/validate";

let errors = 0;
for (const p of PROGRAMS) {
  const issues = validateProgram(p);
  errors += issues.filter((i) => i.level === "error").length;
  console.log(`\n${p.name}: ${issues.length ? "" : "✓ ללא הערות"}`);
  for (const i of issues) console.log(`  ${i.level === "error" ? "✗" : "!"} ${i.message}`);
}
const starts = startCheck(PROGRAMS);
errors += starts.length;
console.log(`\nתחנות פתיחה: ${PROGRAMS.map((p) => `${p.id}=${p.start}`).join(" · ")} ${starts.length ? "" : "✓"}`);
for (const i of starts) console.log(`  ✗ ${i.program}: ${i.message}`);
const repeats = crossCheck(PROGRAMS);
console.log(`\nחזרתיות בין תוכניות: ${repeats.length ? "" : "אין"}`);
for (const r of repeats) console.log(`  תחנה ${r.station}: ${exerciseById(r.exercise)?.exercise.name} (${r.programs.join(", ")})`);
process.exit(errors ? 1 : 0);
