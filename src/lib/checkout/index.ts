import type { Audience, Plan, SiteContent } from "@/catalog/types";
import { arboxLinkProvider } from "./arbox-link";
import type { CheckoutProvider, CheckoutState } from "./types";

export type { CheckoutProvider, CheckoutState, PendingReason } from "./types";

const providers: Record<CheckoutProvider["id"], CheckoutProvider> = {
  "arbox-link": arboxLinkProvider,
};

export function getCheckoutProvider(content: SiteContent): CheckoutProvider {
  return providers[content.checkout.provider];
}

export function resolveCheckout(content: SiteContent, plan: Plan, audience: Audience): CheckoutState {
  return getCheckoutProvider(content).resolve({ plan, audience, settings: content.checkout });
}

/** עמוד הבחירה באתר (סיכום המסלול לפני מעבר לתשלום). */
export const joinHref = (plan: Plan, audience: Audience) => `/join?plan=${encodeURIComponent(plan.id)}&a=${audience}`;

/** מעבר לתשלום דרך האתר (נמדד ונרשם), ומשם לספק. */
export const goHref = (plan: Plan, audience: Audience) => `/go/${encodeURIComponent(plan.id)}?a=${audience}`;
