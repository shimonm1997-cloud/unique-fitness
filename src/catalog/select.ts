import type { Audience, Plan, PlanFamilyKey, SiteContent } from "./types";
import { formatNum, priceFor } from "./pricing";

/** בחירות נפוצות מתוך התוכן: מסלולים פעילים למתחם, קיבוץ לכרטיסים, תגיות מחיר בטקסטים. */

export function visiblePlans(content: SiteContent, audience: Audience): Plan[] {
  return content.plans.filter((p) => p.active && p.audiences.includes(audience)).sort((a, b) => a.order - b.order);
}

export function findPlan(content: SiteContent, id: string | null | undefined): Plan | undefined {
  return content.plans.find((p) => p.id === id);
}

export type PlanGroup = { family: PlanFamilyKey; plans: Plan[] };

/** מסלולים מאותה משפחה מוצגים בכרטיס אחד עם בורר (למשל 1/2/3 בשבוע). */
export function groupPlans(plans: Plan[]): PlanGroup[] {
  const groups: PlanGroup[] = [];
  for (const p of plans) {
    const g = groups.find((x) => x.family === p.family);
    if (g) g.plans.push(p);
    else groups.push({ family: p.family, plans: [p] });
  }
  return groups;
}

export const FAMILY_TITLE: Record<PlanFamilyKey, string> = {
  trial: "חודש היכרות",
  group: "אימונים קבוצתיים",
  commitment: "מנוי התמדה",
  vip: "ליווי מתקדם (VIP)",
};

/**
 * תגיות בטקסטים שמחושבות מהמחירון, כדי שמחיר לא ייכתב ידנית בטקסט:
 *   {price:<id>}  מחיר האתר למסלול
 *   {store:<id>}  המחיר במקום
 *   {total:<id>}  סה"כ לתקופה (מנויי התחייבות)
 *   {discount}    אחוז הנחת האתר
 * תגית של מסלול שלא קיים נשארת כמו שהיא, כדי שתבלוט בבדיקה.
 */
export function fillTokens(text: string, content: SiteContent): string {
  const ctx = { pricing: content.pricing, promotions: content.promotions };
  return text
    .replace(/\{discount\}/g, formatNum(content.pricing.onlineDiscountPercent))
    .replace(/\{(price|store|total):([a-z0-9-]+)\}/g, (m, kind: string, id: string) => {
      const plan = findPlan(content, id);
      if (!plan) return m;
      const p = priceFor(plan, ctx);
      return formatNum(kind === "price" ? p.siteMonthly : kind === "store" ? p.storeMonthly : p.siteTotal);
    });
}

export function forScope<T extends { audience: "all" | Audience }>(items: T[], audience: Audience): T[] {
  return items.filter((i) => i.audience === "all" || i.audience === audience);
}
