import type { Plan, Pricing, Promotion } from "./schema";

/** חישובי מחיר. טהור (רץ גם בשרת וגם בדפדפן) — כל הנתונים מגיעים מהתוכן, לא מקוד. */

export type PlanPricing = {
  storeMonthly: number;
  siteMonthly: number;
  monthlySaving: number;
  /** מספר חודשים שהמחיר מכסה (1 לחודשי/חד־פעמי). */
  months: number;
  storeTotal: number;
  siteTotal: number;
  totalSaving: number;
  /** אחוז חיסכון בפועל (אחרי עיגול), מעוגל לשלם. */
  savingPercent: number;
  hasDiscount: boolean;
  /** הסכום לתשלום ברכישה: התחייבות = כל התקופה מראש; אחרת = חודש אחד / חד־פעמי. */
  chargeNow: number;
  installments: number;
  /** מבצע פעיל שחל על המסלול (אם יש). */
  promo: Promotion | null;
};

export type PricingContext = { pricing: Pricing; promotions: Promotion[]; now?: Date };

const round2 = (n: number) => Math.round(n * 100) / 100;

const day = (d: Date) => d.toISOString().slice(0, 10);

export function promoActive(p: Promotion, now = new Date()): boolean {
  if (!p.active) return false;
  const today = day(now);
  if (p.startsAt && today < p.startsAt) return false;
  if (p.endsAt && today > p.endsAt) return false;
  return true;
}

export function promoFor(plan: Plan, ctx: PricingContext): Promotion | null {
  const live = ctx.promotions.filter((p) => promoActive(p, ctx.now) && (p.planIds.length === 0 || p.planIds.includes(plan.id)));
  return live.sort((a, b) => b.discountPercent - a.discountPercent)[0] ?? null;
}

export function priceFor(plan: Plan, ctx: PricingContext): PlanPricing {
  const months = plan.billing === "commitment" ? (plan.commitmentMonths ?? 1) : 1;
  const round = (n: number) => (ctx.pricing.roundDownToShekel ? Math.floor(n) : round2(n));

  const regular = plan.siteFixedPrice ?? (plan.onlineDiscount ? plan.storeMonthly * (1 - ctx.pricing.onlineDiscountPercent / 100) : plan.storeMonthly);
  const promo = promoFor(plan, ctx);
  const promoPrice = promo ? plan.storeMonthly * (1 - promo.discountPercent / 100) : Infinity;
  // מבצע חל רק אם הוא באמת זול יותר מהמחיר הרגיל באתר.
  const usePromo = promo !== null && promoPrice < regular;
  const siteMonthly = round(usePromo ? promoPrice : regular);

  const storeTotal = plan.storeMonthly * months;
  const siteTotal = round2(siteMonthly * months);
  const totalSaving = round2(storeTotal - siteTotal);
  return {
    storeMonthly: plan.storeMonthly,
    siteMonthly,
    monthlySaving: round2(plan.storeMonthly - siteMonthly),
    months,
    storeTotal,
    siteTotal,
    totalSaving,
    savingPercent: storeTotal ? Math.round((totalSaving / storeTotal) * 100) : 0,
    hasDiscount: totalSaving > 0,
    chargeNow: plan.billing === "commitment" ? siteTotal : siteMonthly,
    installments: plan.billing === "commitment" ? (plan.maxInstallments ?? 1) : 1,
    promo: usePromo ? promo : null,
  };
}

const ils = new Intl.NumberFormat("he-IL", { maximumFractionDigits: 2 });
export const formatILS = (n: number) => `${ils.format(n)} ₪`;
export const formatNum = (n: number) => ils.format(n);
