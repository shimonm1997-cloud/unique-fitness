"use client";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Plan, SiteContent } from "@/catalog/types";
import { priceFor, type PlanPricing } from "@/catalog/pricing";
import { fillTokens } from "@/catalog/select";

type Ctx = {
  content: SiteContent;
  price: (plan: Plan) => PlanPricing;
  /** ממלא תגיות מחיר ({price:id}, {discount}...) בטקסט. */
  t: (text: string) => string;
};

const C = createContext<Ctx | null>(null);

/** מעביר את תוכן האתר (מהשרת) לרכיבי הדפדפן. */
export function ContentProvider({ content, children }: { content: SiteContent; children: ReactNode }) {
  const value = useMemo<Ctx>(() => {
    const ctx = { pricing: content.pricing, promotions: content.promotions };
    return { content, price: (plan) => priceFor(plan, ctx), t: (text) => fillTokens(text, content) };
  }, [content]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useContent(): Ctx {
  const v = useContext(C);
  if (!v) throw new Error("useContent must be used inside ContentProvider");
  return v;
}
