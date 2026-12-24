"use client";
import { useEffect, useState } from "react";
import { findPlan } from "@/catalog/select";
import { readSelection, type Selection } from "@/lib/selection";
import { track } from "@/lib/analytics";
import { whatsappLink } from "@/content/site";
import { useContent } from "@/components/ContentProvider";
import { Button } from "@/components/ui/Button";

/** מציג את המסלול שנבחר (מהדפדפן) ושולח checkout_return – לא purchase. */
export function ThanksTracker() {
  const { content } = useContent();
  const [sel, setSel] = useState<Selection | null>(null);
  useEffect(() => {
    const s = readSelection();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage
    setSel(s);
    track("checkout_return", s ? { plan: s.planId, audience: s.audience, value: s.price, currency: "ILS" } : {});
  }, []);
  const plan = sel ? findPlan(content, sel.planId) : undefined;
  const wa = whatsappLink(plan ? `היי, הצטרפתי ל-${plan.name} דרך האתר` : "היי, הצטרפתי דרך האתר");
  return (
    <>
      {plan && sel && (
        <p className="mt-6 text-sm text-bone/60">המסלול שבחרת: <b className="text-bone">{plan.name}</b> · {content.copy[sel.audience].label}</p>
      )}
      {wa && <div className="mt-10"><Button href={wa} external cta="thanks_whatsapp">יש שאלה? כתבו לנו</Button></div>}
    </>
  );
}
