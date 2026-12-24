"use client";
import { useEffect } from "react";
import type { Audience, Plan } from "@/catalog/types";
import { formatILS } from "@/catalog/pricing";
import { goHref, type CheckoutState } from "@/lib/checkout";
import { track } from "@/lib/analytics";
import { saveSelection } from "@/lib/selection";
import { site, whatsappLink } from "@/content/site";
import { useContent } from "@/components/ContentProvider";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export function JoinActions({ plan, audience, state, pendingNote }: { plan: Plan; audience: Audience; state: CheckoutState; pendingNote: string }) {
  const { content, price } = useContent();
  const p = price(plan);
  const label = content.copy[audience].label;

  useEffect(() => {
    saveSelection({ planId: plan.id, audience, price: p.chargeNow });
    track("begin_checkout", { plan: plan.id, audience, value: p.chargeNow, currency: "ILS", checkout: state.status });
  }, [plan.id, audience, p.chargeNow, state.status]);

  const summary = `${plan.name} · ${label} · ${formatILS(p.chargeNow)}${plan.billing === "monthly" ? " לחודש" : plan.billing === "commitment" ? ` (${p.months} חודשים)` : ""}`;

  if (state.status === "ready") {
    return (
      <div className="flex flex-col justify-center">
        <p className="text-sm text-bone/60">לתשלום עכשיו</p>
        <p className="mt-1 font-num text-4xl" dir="ltr">{formatILS(p.chargeNow)}</p>
        {p.installments > 1 && <p className="mt-1 text-sm text-bone/60">אפשר לפרוס עד {p.installments} תשלומים</p>}
        <span className="contents" onClickCapture={() => track("checkout_click", { plan: plan.id, audience, value: p.chargeNow, currency: "ILS" })}>
          <Button href={goHref(plan, audience)} size="lg" className="mt-8 w-full" external>להשלמת ההצטרפות</Button>
        </span>
        <p className="mt-5 flex items-start gap-2 text-sm text-bone/60">
          <Icon name="shield" className="mt-0.5 size-4 shrink-0 text-gold" />
          התשלום מתבצע בעמוד מאובטח של מערכת המנויים של יוניק. פרטי האשראי לא נשמרים באתר.
        </p>
      </div>
    );
  }

  const wa = whatsappLink(`היי, אני רוצה להצטרף ל-${summary}`);
  const tel = site.contact.phone ? `tel:${site.contact.phone.replace(/[^\d+]/g, "")}` : null;
  return (
    <div className="flex flex-col justify-center">
      <p className="inline-flex w-fit items-center gap-2 border border-gold/40 px-3 py-1.5 text-xs text-gold-hi">
        <Icon name="clock" className="size-4" /> הרכישה באתר בהכנה
      </p>
      <p className="mt-5 text-lg font-light leading-relaxed text-bone/85">{pendingNote}</p>
      {wa && (
        <span className="contents" onClickCapture={() => { track("checkout_pending_contact", { plan: plan.id, audience, channel: "whatsapp" }); track("whatsapp_click", { place: "join" }); }}>
          <Button href={wa} size="lg" className="mt-8 w-full" external>להצטרפות בוואטסאפ</Button>
        </span>
      )}
      {tel && (
        <a href={tel} onClick={() => track("checkout_pending_contact", { plan: plan.id, audience, channel: "phone" })}
          className="mt-4 text-center text-sm text-bone/70 underline-offset-4 hover:text-bone hover:underline">או בטלפון: {site.contact.phone}</a>
      )}
    </div>
  );
}
