import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPlan, plans } from "@/content/plans";
import { priceFor } from "@/lib/pricing";
import { JoinForm } from "./JoinForm";
import { Logo } from "@/components/ui/Logo";
import Link from "next/link";

export const metadata: Metadata = { title: "הצטרפות", robots: { index: false } };

export default async function JoinPage({ searchParams }: PageProps<"/join">) {
  const sp = await searchParams;
  const plan = getPlan(typeof sp.plan === "string" ? sp.plan : undefined);
  if (!plan) redirect("/#plans");
  const options = plans.filter((p) => p.purchasable).map((p) => ({ id: p.id, name: p.name, price: priceFor(p), billing: p.billing, months: p.commitmentMonths ?? 1 }));
  return (
    <div className="min-h-svh bg-ink">
      <header className="border-b border-white/5">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <Link href="/" aria-label="חזרה לדף הבית"><Logo /></Link>
          <span className="text-sm text-mute">תשלום מאובטח</span>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-5xl px-5 py-10 md:py-16">
        <JoinForm initialPlanId={plan.id} options={options} cancelled={sp.cancelled === "1"} />
      </main>
    </div>
  );
}
