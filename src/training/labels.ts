/** תוויות תצוגה משותפות לכלי בעמוד הניהול ולדף התוכניות המודפס. */
import type { Exercise, Pattern, Region } from "./stations";
import type { ProgramRow, SetFormat } from "./programs";

export const PATTERN_LABEL: Record<Pattern, string> = {
  squat: "Squat", hinge: "Hinge", push: "Push", pull: "Pull", core: "ליבה", isolation: "מבודד",
};

export const REGION_LABEL: Record<Region, string> = {
  quads: "ארבע ראשי", glutes: "עכוז", hams: "משתלבים", adductors: "מקרבים", erectors: "זוקפי גב",
  lats: "רחב גבי", upperBack: "גב עליון", chest: "חזה", delts: "כתפיים", biceps: "דו-ראשי", triceps: "תלת-ראשי",
  core: "בטן", grip: "אחיזה", calves: "שוקיים",
};

export const FORMAT_LABEL: Record<SetFormat, string> = { straight3: "3", ramp3: "3 עולים", uni2: "2 לכל צד" };

export const restLabel = (r: Pick<ProgramRow, "format">) => (r.format === "uni2" ? "60 שנ׳ אחרי שני הצדדים" : "60 שנ׳");

/** שרירים עיקריים: אזורים בעומס 2 ומעלה, מהגבוה לנמוך (בלי אחיזה). */
export const musclesOf = (e: Exercise) =>
  (Object.entries(e.local) as [Region, number][])
    .filter(([r, v]) => v >= 2 && r !== "grip")
    .sort((a, b) => b[1] - a[1])
    .map(([r]) => REGION_LABEL[r])
    .join(", ");

/** הודעות הבדיקה כתובות עם מפתחות אזור באנגלית. כאן הן מתורגמות לתצוגה. */
export const friendlyIssue = (m: string) => m.replace(/על (\w+)/g, (_, r: string) => `על ${REGION_LABEL[r as Region] ?? r}`);
