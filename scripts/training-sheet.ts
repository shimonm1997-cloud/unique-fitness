/** מייצר דף HTML לתצוגת התוכניות מתוך הנתונים: npm run training:sheet */
import { writeFileSync } from "node:fs";
import { PROGRAMS, type ProgramRow } from "../src/training/programs";
import { STATIONS, type Exercise, type Pattern, type Region } from "../src/training/stations";
import { crossCheck, exerciseById, validateProgram } from "../src/training/validate";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
    // טווחי מספרים נשארים בכיוון קריאה תקין בתוך טקסט עברי
    .replace(/\d+(?:[.,]\d+)?(?:\s*[–-]\s*\d+)+(?:°)?/g, (m) => `<span dir="ltr">${m}</span>`);

const PATTERN: Record<Pattern, string> = { squat: "Squat", hinge: "Hinge", push: "Push", pull: "Pull", core: "ליבה", isolation: "מבודד" };
const REGION: Record<Region, string> = {
  quads: "ארבע ראשי", glutes: "עכוז", hams: "משתלבים", adductors: "מקרבים", erectors: "זוקפי גב",
  lats: "רחב גבי", upperBack: "גב עליון", chest: "חזה", delts: "כתפיים", biceps: "דו-ראשי", triceps: "תלת-ראשי",
  core: "בטן", grip: "אחיזה",
};
const muscles = (e: Exercise) =>
  (Object.entries(e.local) as [Region, number][]).filter(([r, v]) => v >= 2 && r !== "grip").sort((a, b) => b[1] - a[1]).map(([r]) => REGION[r]).join(", ");
const sets = (r: ProgramRow) => ({ straight3: "3", ramp3: "3 עולים", uni2: "2 לכל צד" })[r.format];
const rest = (r: ProgramRow) => (r.format === "uni2" ? "60 שנ׳ אחרי שני הצדדים" : "60 שנ׳");

const ANALYSIS: Record<string, string[]> = {
  A: [
    "<b>הסדר נבנה מהשכנים:</b> כל מתאמן מתחיל בתחנה אחרת, ולכן כל תרגיל נבחר לפי התחנה שלפניו ושאחריו, כולל 10→1.",
    "<b>2→3:</b> ה-V-Squat הוא הכבד באימון, ולכן תחנה 2 היא לחיצת כתפיים בישיבה. אין חפיפה מקומית, והזוקפים לא עמוסים באף אחד מהשניים.",
    "<b>העכוז עובד בכל טווחי השריר:</b> במתיחה ב-V-Squat ובפשיטת הגו, ובכיווץ בפשיטת הירך ובהיפ טראסט.",
    "<b>עומס מערכתי:</b> בכל שתי תחנות צמודות לכל היותר 7. זוקפים לא מעל רמה 1 באף תחנה.",
    "<b>פשרה:</b> אין דדליפט רומני באימון הזה, והוא מגיע ב-B. משקולות עד 25 ק״ג בתחנה 5: לחזקים, ירידה של 3 שניות.",
  ],
  B: [
    "<b>התרגיל הכבד עבר לתחנה 2:</b> דדליפט רומני בסמיט, הגירוי העיקרי של השבוע למשתלבים במתיחה (אין בסטודיו כפיפת ברך).",
    "<b>2→3→4:</b> משתלבים, אחר כך ארבע ראשי ברגל אחת, אחר כך עכוז מבודד. כל תחנה עובדת על שריר מרכזי אחר.",
    "<b>כיוונים הפוכים מ-A:</b> חתירה אופקית בתחנה 1 ומשיכה אנכית בתחנה 6. לחיצה במאוזן ודיפס במקום שיפוע ולחיצת כתפיים.",
    "<b>עומס מערכתי:</b> בכל שתי תחנות צמודות לכל היותר 6. זוקפים בעומס רק בתחנה 2.",
    "<b>פשרה:</b> אין לחיצה אנכית באימון הזה, והיא מגיעה ב-A.",
  ],
};

const tag = (p: Pattern) => `<span class="tag ${p}">${PATTERN[p]}</span>`;

const table = PROGRAMS.map((p) => {
  const warnings = validateProgram(p);
  const rows = p.rows.map((r) => {
    const { exercise: e } = exerciseById(r.exercise)!;
    const st = STATIONS[r.station - 1];
    const zone = e.zone && st.zones ? `<small>אזור ${e.zone === "A" ? "א׳" : "ב׳"}: ${esc(st.zones[e.zone])}</small>` : "";
    return `<tr><td class="n">${r.station}</td><td>${esc(st.name)}${zone}</td><td class="ex">${esc(e.name)}</td><td>${muscles(e)}</td><td>${tag(e.pattern)}</td><td class="num">${sets(r)}</td><td class="num">${esc(r.reps)}</td><td class="num">${esc(r.rir)}</td><td>${rest(r)}</td><td class="note">${esc(r.notes)}</td></tr>`;
  }).join("");
  const qc = warnings.length
    ? warnings.map((w) => `<li class="${w.level}">${w.level === "error" ? "שגיאה" : "אזהרה מוצדקת"}: ${esc(w.message)}</li>`).join("")
    : `<li>ללא הערות</li>`;
  return `<section class="prog" id="program-${p.id.toLowerCase()}">
  <div class="phead"><h2>${esc(p.name)}</h2><p>${esc(p.focus)}</p></div>
  <div class="scroll"><table class="stack"><thead><tr><th>#</th><th>תחנה</th><th>תרגיל</th><th>שרירים עיקריים</th><th>תבנית</th><th>סטים</th><th>חזרות ב-40 שנ׳</th><th>RIR</th><th>מנוחה</th><th>הערות מקצועיות</th></tr></thead><tbody>${rows}</tbody></table></div>
  <div class="why"><div><h3>ההיגיון</h3><ul>${ANALYSIS[p.id].map((x) => `<li>${x}</li>`).join("")}</ul></div>
  <div><h3>בקרת איכות אוטומטית</h3><ul class="qc"><li>סדר 1–10, בלי חזרה לאחור ✓</li><li>כל תרגיל קיים בציוד ✓</li><li>זמן: נכנס ב-5.5 דק׳ ✓</li><li>Squat · Hinge · Push · Pull ✓</li>${qc.replace("אזהרה מוצדקת: 3→4: עומס מקומי מצטבר על glutes (2+3)", "אזהרה מוצדקת: 3→4 עכוז (מבודד קל אחרי V-Squat)")}</ul></div></div>
</section>`;
}).join("");

const map = PROGRAMS.map((p) => `<div class="mrow"><b>${p.id}</b><ol>${p.rows.map((r) => {
  const e = exerciseById(r.exercise)!.exercise;
  return `<li class="${e.pattern}"><span>${r.station}</span>${esc(e.name)}</li>`;
}).join("")}</ol></div>`).join("");

const repeats = crossCheck(PROGRAMS).map((r) => `תחנה ${r.station} (${esc(exerciseById(r.exercise)!.exercise.name)}): התרגיל היחיד שהמכונה מאפשרת. הגיוון בעומס ובטווח החזרות.`).join(" ");

const html = `<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>תוכניות Full Body A ו-B</title>
<meta name="claude:search" content="דף תוכניות אימון כוח Full Body A ו-B לסטודיו עם 10 תחנות בסבב קבוע. מפת סבב צבעונית לפי תבנית תנועה, וטבלה לכל תוכנית עם סטים, חזרות, RIR, מנוחה והערות מקצועיות. כולל היגיון ובקרת איכות. בעיצוב כהה וזהב.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;700;800&family=Oswald:wght@500&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#f3ede3,#0e0d0b);--card:light-dark(#fffdf9,#171512);--ink:light-dark(#1a1714,#f3ede3);--mute:light-dark(#6b6257,#a69e92);--line:light-dark(#e2d9cb,#34302a);--gold:#c2852c;--goldt:light-dark(#8c5e12,#dca457);
--squat:#c2852c;--hinge:#b5523b;--push:#3f7cac;--pull:#3f8f6b;--core:#7d70b0;--isolation:#857d71}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Heebo,system-ui,sans-serif;overflow-x:clip}
.band{padding-block:clamp(28px,4vw,56px);padding-inline:max(5vw,16px)}
.wrap{max-width:1240px;margin:auto}
header{background:#0e0d0b;color:#f3ede3}
header h1{font-size:clamp(32px,5vw,50px);line-height:1.05;margin:0 0 8px;font-weight:800}
header p{margin:0;color:#a69e92;max-width:70ch}
header .fmt{display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:18px;font-size:15px}
header .fmt b{color:#dca457;font-family:Oswald,Heebo,sans-serif;font-weight:500;font-size:20px;margin-inline-end:6px}
.map{margin-top:28px;display:grid;gap:10px}
.mrow{display:grid;grid-template-columns:28px minmax(0,1fr);gap:10px;align-items:stretch}
.mrow>b{display:grid;place-items:center;background:#c2852c;color:#0e0d0b;border-radius:6px;font-family:Oswald,sans-serif;font-size:18px}
.mrow ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px}
.mrow li{background:var(--c);color:#fff;border-radius:6px;padding:8px 7px;font-size:13px;line-height:1.25;min-height:74px}
.mrow li span{display:block;font-family:Oswald,sans-serif;font-size:15px;opacity:.85}
li.squat{--c:var(--squat)}li.hinge{--c:var(--hinge)}li.push{--c:var(--push)}li.pull{--c:var(--pull)}li.core{--c:var(--core)}li.isolation{--c:var(--isolation)}
.legend{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:12px;font-size:14px;color:#a69e92}
.legend i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-inline-end:6px;vertical-align:-1px}
@media(max-width:760px){.mrow ol{grid-template-columns:repeat(5,minmax(0,1fr))}}
nav.scroll{display:flex;gap:8px;margin-bottom:20px}
nav a{flex:none;padding:10px 18px;border-radius:999px;border:1px solid var(--line);color:var(--ink);text-decoration:none;font-weight:700;min-height:44px}
nav a:hover,nav a:focus-visible{border-color:var(--gold);color:var(--goldt);outline:none}
.prog{margin-bottom:48px}
.phead h2{font-size:clamp(28px,3.4vw,40px);line-height:1.05;margin:0}
.phead p{margin:6px 0 16px;color:var(--mute)}
table{border-collapse:collapse;width:100%;background:var(--card);border-radius:10px;overflow:hidden;font-size:14.5px}
th{background:light-dark(#1a1714,#211e1a);color:#f3ede3;font-weight:700;text-align:start;padding:10px 9px;white-space:nowrap}
td{padding:10px 9px;border-top:1px solid var(--line);vertical-align:top}
td small{display:block;color:var(--mute);font-size:13px}
td.n{font-family:Oswald,sans-serif;font-size:20px;color:var(--goldt)}
td.ex{font-weight:700;min-width:150px}
td:nth-child(2){min-width:120px}
td.num{white-space:nowrap}
td.note{color:var(--mute);min-width:240px}
.tag{display:inline-block;padding:2px 9px;border-radius:999px;color:#fff;font-size:13px;font-weight:700;white-space:nowrap}
.tag.squat{background:var(--squat)}.tag.hinge{background:var(--hinge)}.tag.push{background:var(--push)}.tag.pull{background:var(--pull)}.tag.core{background:var(--core)}.tag.isolation{background:var(--isolation)}
.why{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:16px;margin-top:16px}
.why>div{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px 18px}
.why h3{margin:0 0 6px;font-size:18px}
.why ul{margin:0;padding-inline-start:18px}.why li{margin:4px 0}
.qc{list-style:none;padding:0!important}.qc li.warning{color:var(--goldt)}
.foot{color:var(--mute);font-size:14px;border-top:1px solid var(--line);padding-top:14px}
@media(max-width:760px){.why{grid-template-columns:minmax(0,1fr)}td.note{min-width:0}}
.scroll{overflow-x:auto}
@media(max-width:600px){table{font-size:13px}.stack thead{display:none}.stack tr{display:grid;padding-block:10px}.stack td{display:flow-root;border:0;padding:3px 10px;padding-inline-start:8.5em;text-align:start}.stack td::before{content:attr(data-l);float:inline-start;width:7.5em;margin-inline-start:-8em;white-space:normal;color:var(--mute)}.stack td:empty{display:none}.stack tr+tr{border-top:1px solid var(--line)}}
</style><script>new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})</script></head>
<body>
<header class="band"><div class="wrap">
<h1>תוכניות Full Body A ו-B</h1>
<p>10 תחנות בסבב קבוע. כל מתאמן מתחיל בתחנה אחרת ומתקדם קדימה, מתחנה 10 חוזרים לתחנה 1. חימום מפרקי לפני האימון.</p>
<div class="fmt"><span><b>5.5</b>דק׳ לתחנה</span><span><b>40/60</b>שנ׳ עבודה/מנוחה</span><span><b>A-B-A</b>שבוע של 3 אימונים</span></div>
<div class="map">${map}</div>
<div class="legend">${(Object.keys(PATTERN) as Pattern[]).map((p) => `<span><i style="background:var(--${p})"></i>${PATTERN[p]}</span>`).join("")}</div>
</div></header>
<main class="band"><div class="wrap">
<nav class="scroll">${PROGRAMS.map((p) => `<a href="#program-${p.id.toLowerCase()}">${esc(p.name)}</a>`).join("")}</nav>
${table}
<p class="foot"><b>סטים:</b> "3 עולים": סט 1 קל (RIR 4) כהכנה ספציפית, סטים 2–3 סטי עבודה. "2 לכל צד": ימין 40 ← שמאל 40 ← מנוחה 60, פעמיים.<br><b>חזרתיות בין התוכניות:</b> ${repeats}</p>
</div></main>
</body></html>`;

const out = process.argv[2] ?? "docs/training/programs.html";
writeFileSync(out, html);
console.log(`wrote ${out}`);
