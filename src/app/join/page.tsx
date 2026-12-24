import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { audienceSchema } from "@/catalog/schema";
import { findPlan } from "@/catalog/select";
import { resolveCheckout } from "@/lib/checkout";
import { getSiteContent } from "@/lib/server/site-content";
import { Logo } from "@/components/ui/Logo";
import { PriceBlock } from "@/components/sections/Plans";
import { JoinActions } from "./JoinActions";

export const metadata: Metadata = { title: "סיכום הבחירה", robots: { index: false, follow: false } };

/** סיכום המסלול שנבחר לפני מעבר לתשלום. במצב הכנה – הצטרפות בשיחה, בלי להציג רכישה שאינה פעילה. */
export default async function Join({ searchParams }: PageProps<"/join">) {
  const sp = await searchParams;
  const content = await getSiteContent();
  const plan = findPlan(content, typeof sp.plan === "string" ? sp.plan : null);
  const a = audienceSchema.safeParse(sp.a);
  const audience = a.success ? a.data : "men";
  if (!plan || !plan.active || !plan.audiences.includes(audience)) redirect("/#plans");

  const state = resolveCheckout(content, plan, audience);

  return (
    <div className="min-h-svh">
      <header className="border-b border-bone/8">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 md:h-20 md:px-10">
          <Link href="/" aria-label="Unique Fitness – דף הבית"><Logo /></Link>
          <Link href="/#plans" className="text-sm text-bone/70 hover:text-bone">← חזרה למסלולים</Link>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-5xl px-5 py-14 md:px-10 md:py-20">
        <ol className="mb-10 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-bone/55" aria-label="שלבי ההצטרפות">
          <li>מתחם</li><li aria-hidden="true">·</li><li>מסלול</li><li aria-hidden="true">·</li>
          <li className="text-gold" aria-current="step">סיכום</li><li aria-hidden="true">·</li><li>הצטרפות</li>
        </ol>
        <p className="text-sm text-gold">{content.copy[audience].label}</p>
        <h1 className="display mt-3 text-[3.6rem] md:text-[5.5rem]">{plan.name}</h1>
        {plan.tagline && <p className="mt-4 max-w-xl text-lg font-light text-bone/70">{plan.tagline}</p>}

        <div className="mt-12 grid gap-10 border border-bone/10 bg-coal p-7 md:grid-cols-[1fr_1fr] md:p-10">
          <div>
            <PriceBlock plan={plan} />
            {plan.features.length > 0 && (
              <ul className="mt-8 space-y-3 border-t border-bone/10 pt-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 font-light text-bone/80"><span className="mt-[.7em] h-px w-3 shrink-0 bg-gold" aria-hidden="true" />{f}</li>
                ))}
              </ul>
            )}
          </div>
          <JoinActions plan={plan} audience={audience} state={state} pendingNote={content.checkout.pendingNote} />
        </div>
        <p className="mt-8 text-sm text-bone/50">
          תנאי ההצטרפות והביטול מופיעים ב<Link href="/terms" className="underline underline-offset-4 hover:text-bone">תקנון</Link>.
        </p>
      </main>
    </div>
  );
}
