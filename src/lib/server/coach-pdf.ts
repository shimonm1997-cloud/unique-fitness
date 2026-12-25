import "server-only";
import path from "node:path";
import bidiFactory from "bidi-js";
import PDFDocument from "pdfkit";
import { questions } from "@/questionnaire/questions";
import { answerView } from "@/questionnaire/answers";
import { displayPhone, formatDate, formatDateTime } from "@/lib/format";
import type { CoachRow, Submission } from "./coaches";

/**
 * PDF של תשובות מאמן/ת, עם טקסט אמיתי ולא תמונה.
 * pdfkit לא מסדר עברית מעורבת באנגלית, מספרים וסימני פיסוק, ולכן שבירת השורות וסדר התצוגה (bidi) מחושבים כאן.
 */

const bidi = bidiFactory();
const GOLD = "#a56d1c";
const INK = "#0e0d0b";
const GREY = "#5f594f";
const PAGE = { width: 595.28, height: 841.89 };
const M = 52;
const RIGHT = PAGE.width - M;
const BOTTOM = PAGE.height - 62;

type Weight = "regular" | "bold";
type Style = { font: Weight; size: number; color: string; width: number; right: number; lineHeight?: number };

const HEBREW = /[\u0590-\u05ff\ufb1d-\ufb4f]/;
const EMOJI = /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u;
const segmenter = new Intl.Segmenter("he", { granularity: "grapheme" });
const graphemes = (s: string) => [...segmenter.segment(s)].map((g) => g.segment);
/** סימני כיוון ותווי בקרה בלתי נראים: משפיעים על הסדר, לא מצוירים. */
const visible = (s: string) => s.replace(/[\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff\u0000-\u0008\u000b-\u001f]/g, "");

export async function coachPdf(coach: CoachRow, submission: Submission): Promise<Buffer> {
  const root = process.cwd();
  const font = (f: string) => path.join(root, "src/assets/fonts", f);
  const doc = new PDFDocument({
    size: "A4",
    margin: 0,
    bufferPages: true,
    font: font("Heebo-400.ttf"),
    lang: "he",
    info: { Title: `שאלון אישי – ${coach.fullName}`, Author: "UNIQUE FITNESS" },
  });
  doc.registerFont("regular", font("Heebo-400.ttf")).registerFont("bold", font("Heebo-700.ttf")).registerFont("emoji", font("NotoEmoji-400.ttf"));
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const finished = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  let y = 0;

  /** מחלק טקסט למקטעים לפי גופן: אימוג'י בגופן נפרד. */
  const fontRuns = (s: string) => {
    const runs: { emoji: boolean; text: string }[] = [];
    for (const g of graphemes(s)) {
      const emoji = EMOJI.test(g) && !/^[\d#*]$/.test(g);
      const last = runs.at(-1);
      if (last && last.emoji === emoji) last.text += g;
      else runs.push({ emoji, text: g });
    }
    return runs;
  };
  const measure = (s: string, st: Style) =>
    fontRuns(visible(s)).reduce((w, r) => w + doc.font(r.emoji ? "emoji" : st.font).fontSize(st.size).widthOfString(r.text), 0);

  function wrap(paragraph: string, st: Style): string[] {
    const lines: string[] = [];
    let line = "";
    for (let word of paragraph.split(/(?<=\s)/)) {
      if (line && measure((line + word).trimEnd(), st) > st.width) {
        lines.push(line);
        line = "";
      }
      // מילה ארוכה משורה (כתובת אתר למשל) נשברת באמצע.
      while (measure(word.trimEnd(), st) > st.width) {
        let part = "";
        for (const g of graphemes(word)) {
          if (part && measure(part + g, st) > st.width) break;
          part += g;
        }
        lines.push(part);
        word = word.slice(part.length);
      }
      line += word;
    }
    return [...lines, line];
  }

  /** מצייר שורה אחת מיושרת לימין, מקטע-מקטע לפי סדר התצוגה. */
  function drawLine(text: string, base: "rtl" | "ltr", st: Style) {
    const line = text.trimEnd();
    const { levels } = bidi.getEmbeddingLevels(line, base);
    const runs: { level: number; text: string }[] = [];
    for (let i = 0; i < line.length; i++) {
      const last = runs.at(-1);
      if (last && last.level === levels[i]) last.text += line[i];
      else runs.push({ level: levels[i], text: line[i] });
    }
    // כלל L2: היפוך רצפים מהרמה הגבוהה לנמוכה.
    for (let lvl = Math.max(0, ...runs.map((r) => r.level)); lvl > 0; lvl--) {
      for (let i = 0; i < runs.length; i++) {
        if (runs[i].level < lvl) continue;
        let j = i;
        while (j < runs.length && runs[j].level >= lvl) j++;
        runs.splice(i, j - i, ...runs.slice(i, j).reverse());
        i = j;
      }
    }
    let x = st.right - measure(line, st);
    for (const run of runs) {
      const rtl = run.level % 2 === 1;
      let text = visible(run.text);
      if (rtl) text = [...text].map((c) => bidi.getMirroredCharacter(c) ?? c).join("");
      // מילה-מילה: pdfkit מסדר מילים תמיד משמאל לימין, ולכן במקטע RTL הסדר נקבע כאן.
      const words = text.split(/(\s+)/).filter(Boolean);
      for (const word of rtl ? words.reverse() : words) {
        const parts = fontRuns(word);
        for (const part of rtl ? parts.reverse() : parts) {
          // fontkit הופך בעצמו מילה עברית; מילת RTL של סימני פיסוק או אימוג'י בלבד הופכים כאן.
          const out = rtl && !HEBREW.test(part.text) ? graphemes(part.text).reverse().join("") : part.text;
          doc.font(part.emoji ? "emoji" : st.font).fontSize(st.size).fillColor(st.color);
          if (out.trim()) doc.text(out, x, y, { lineBreak: false });
          x += doc.widthOfString(out);
        }
      }
    }
  }

  function newPage() {
    doc.addPage();
    y = M;
  }

  function write(text: string, st: Style, onLine?: (top: number, height: number) => void) {
    const h = st.size * (st.lineHeight ?? 1.55);
    for (const paragraph of text.split(/\r?\n/)) {
      const strong = visible(paragraph).match(/\p{L}/u)?.[0];
      const base = strong && !HEBREW.test(strong) ? "ltr" : "rtl";
      for (const line of wrap(paragraph.replace(/\t/g, "    "), st)) {
        if (y + h > BOTTOM) newPage();
        onLine?.(y, h);
        drawLine(line, base, st);
        y += h;
      }
    }
  }
  const height = (text: string, st: Style) => text.split(/\r?\n/).reduce((n, p) => n + wrap(p, st).length, 0) * st.size * (st.lineHeight ?? 1.55);

  // ===== כותרת =====
  doc.rect(0, 0, PAGE.width, 92).fill(INK);
  doc.rect(0, 92, PAGE.width, 3).fill("#c2852c");
  doc.image(path.join(root, "public/brand/logo.png"), RIGHT - 137, 28, { height: 36 });
  const full = RIGHT - M;
  y = 120;
  write("שאלון אישי לצוות המאמנים", { font: "regular", size: 12, color: GOLD, width: full, right: RIGHT });
  write(coach.fullName, { font: "bold", size: 26, color: INK, width: full, right: RIGHT, lineHeight: 1.4 });
  y += 4;
  for (const [k, v] of [
    ["מייל", coach.email],
    ["טלפון", displayPhone(coach.phone)],
    ["תאריך יצירה", formatDate(coach.createdAt)],
    ["הושלם", formatDateTime(submission.submittedAt)],
  ]) {
    const top = y;
    write(k, { font: "regular", size: 10.5, color: GREY, width: 80, right: RIGHT });
    const after = y;
    y = top;
    write(v, { font: "bold", size: 10.5, color: INK, width: full - 90, right: RIGHT - 80 });
    y = Math.max(y, after);
  }
  y += 18;

  // ===== שאלות ותשובות =====
  const titleStyle: Style = { font: "bold", size: 14, color: GOLD, width: full, right: RIGHT };
  const questionStyle: Style = { font: "regular", size: 10, color: GREY, width: full, right: RIGHT };
  const answerStyle: Style = { font: "regular", size: 11.5, color: INK, width: full - 16, right: RIGHT - 16, lineHeight: 1.65 };
  questions.forEach((q, i) => {
    const a = answerView(q, submission.answers);
    const title = `${i + 1}. ${q.title}`;
    // כותרת ושאלה לא נשארות לבד בתחתית עמוד.
    if (y + height(title, titleStyle) + height(q.text, questionStyle) + 50 > BOTTOM) newPage();
    write(title, titleStyle);
    write(q.text, questionStyle);
    y += 7;
    const body = [...a.choices.map((c) => `• ${c}`), a.text].filter(Boolean).join("\n");
    write(body, answerStyle, (top, h) => doc.rect(RIGHT - 2, top - 1, 2, h).fill("#c2852c"));
    y += 22;
  });

  // ===== מספרי עמודים =====
  const { count } = doc.bufferedPageRange();
  for (let i = 0; i < count; i++) {
    doc.switchToPage(i);
    doc.font("regular").fontSize(9).fillColor(GREY);
    doc.text(`${i + 1} / ${count}`, M, PAGE.height - 38, { lineBreak: false });
    doc.text("UNIQUE FITNESS", RIGHT - doc.widthOfString("UNIQUE FITNESS"), PAGE.height - 38, { lineBreak: false });
  }
  doc.end();
  return finished;
}
