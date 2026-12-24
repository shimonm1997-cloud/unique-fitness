"use client";
import type { Plan } from "@/catalog/types";
import { joinHref } from "@/lib/checkout";
import { track } from "@/lib/analytics";
import { useAudience } from "../AudienceProvider";
import { useContent } from "../ContentProvider";
import { Button } from "../ui/Button";

/**
 * כפתור בחירת מסלול. תמיד מוביל לעמוד הבחירה (/join), שבו מוצג סיכום
 * ומשם מעבר לתשלום – או, במצב הכנה, הצטרפות בשיחה. כך לא מוצג כפתור "רכישה" שאינו פעיל.
 */
export function PlanButton({ plan, label, place, size = "md", variant = "gold", className = "" }: { plan: Plan; label?: string; place: string; size?: "md" | "lg"; variant?: "gold" | "ghost"; className?: string }) {
  const { audience } = useAudience();
  const { price } = useContent();
  const onSelect = () => track("select_plan", { plan: plan.id, audience, place, value: price(plan).chargeNow, currency: "ILS" });
  return (
    <span onClickCapture={onSelect} className="contents">
      <Button href={joinHref(plan, audience)} size={size} variant={variant} className={className}>{label ?? "לבחירת המסלול"}</Button>
    </span>
  );
}
