import "server-only";
import writeXlsxFile, { type Row } from "write-excel-file/node";
import { questions } from "@/questionnaire/questions";
import { answerView } from "@/questionnaire/answers";
import { displayPhone, formatDate, formatDateTime } from "@/lib/format";
import { latestSubmissions, listCoaches } from "./coaches";

/** דוח מרוכז: שורה לכל מאמן/ת, עם ההגשה האחרונה. */

const HEAD = ["שם", "מייל", "טלפון", "סטטוס", "נוצר", "הקישור נשלח", "הקישור נפתח", "הושלם"];
const answerHeads = questions.flatMap((q, i) => (q.options ? [`${i + 1}. ${q.title}`, `${i + 1}. ${q.title} – הרחבה`] : [`${i + 1}. ${q.title}`]));

async function reportRows() {
  const [coaches, submissions] = await Promise.all([listCoaches(), latestSubmissions()]);
  return coaches.map((c) => {
    const s = submissions.get(c.id);
    const details = [
      c.fullName,
      c.email,
      displayPhone(c.phone),
      c.status === "completed" ? "הושלם" : c.round > 1 ? "ממתין (נפתח מחדש)" : "ממתין",
      formatDate(c.createdAt),
      c.linkSentAt ? formatDateTime(c.linkSentAt) : "",
      c.openedAt ? formatDateTime(c.openedAt) : "",
      s ? formatDateTime(s.submittedAt) : "",
    ];
    const answers = questions.flatMap((q) => {
      const v = s && answerView(q, s.answers);
      return q.options ? [v?.choices.join(", ") ?? "", v?.text ?? ""] : [v?.text ?? ""];
    });
    return { details, answers };
  });
}

/** תא שמתחיל בתו נוסחה מקבל גרש, כדי ש-Excel לא יריץ טקסט שכתב/ה מאמן/ת כנוסחה. */
function csvCell(v: string) {
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function reportCsv(): Promise<string> {
  const rows = [[...HEAD, ...answerHeads], ...(await reportRows()).map((r) => [...r.details, ...r.answers])];
  // BOM: בלעדיו Excel מציג עברית כג'יבריש.
  return `\ufeff${rows.map((r) => r.map(csvCell).join(",")).join("\r\n")}\r\n`;
}

export async function reportXlsx(): Promise<Buffer> {
  const rows = await reportRows();
  const head = (labels: string[]): Row => labels.map((value) => ({ value, fontWeight: "bold", backgroundColor: "#0e0d0b", textColor: "#dca457", alignVertical: "center", height: 26 }));
  const cell = (value: string) => ({ value, type: String, wrap: true, alignVertical: "top" as const });
  const common = { rightToLeft: true, stickyRowsCount: 1 };
  return writeXlsxFile(
    [
      { ...common, sheet: "סיכום", data: [head(HEAD), ...rows.map((r) => r.details.map(cell))], columns: [22, 30, 15, 18, 13, 18, 18, 18].map((width) => ({ width })) },
      { ...common, stickyColumnsCount: 1, sheet: "תשובות", data: [head(["שם", ...answerHeads]), ...rows.map((r) => [r.details[0], ...r.answers].map(cell))], columns: [{ width: 22 }, ...answerHeads.map(() => ({ width: 48 }))] },
    ],
    { fontFamily: "Arial", fontSize: 11 },
  ).toBuffer();
}
