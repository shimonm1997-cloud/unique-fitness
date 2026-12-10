import { ONLINE_DISCOUNT, ROUND_DOWN_TO_SHEKEL, type Plan } from "@/content/plans";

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
  /** הסכום שמחויב ברכישה: commitment = סה"כ התקופה מראש; אחרת = חודש אחד / חד־פעמי. */
  chargeNow: number;
  installments: number;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

export function priceFor(plan: Plan): PlanPricing {
  const months = plan.billing === "commitment" ? (plan.commitmentMonths ?? 1) : 1;
  const raw = plan.siteFixedPrice ?? (plan.onlineDiscount ? plan.storeMonthly * (1 - ONLINE_DISCOUNT) : plan.storeMonthly);
  const siteMonthly = ROUND_DOWN_TO_SHEKEL ? Math.floor(raw) : round2(raw);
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
  };
}

const ils = new Intl.NumberFormat("he-IL", { maximumFractionDigits: 2 });
export const formatILS = (n: number) => `${ils.format(n)} ₪`;

/** לאן מוביל כפתור רכישה: פריט בחנות Arbox (דרך /go למדידה) או טופס ההצטרפות באתר. */
export const buyHref = (plan: Plan) => (plan.checkoutUrl ? `/go/${plan.id}` : `/join?plan=${plan.id}`);
