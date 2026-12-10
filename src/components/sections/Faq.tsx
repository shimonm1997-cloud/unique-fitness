import { faq } from "@/content/copy";
import { SectionHead } from "../ui/SectionHead";
import { Icon } from "../ui/Icon";

export function Faq() {
  return (
    <section id="faq" className="border-t border-white/5 py-24 md:py-32">
      <div className="mx-auto max-w-3xl px-5">
        <SectionHead eyebrow="שאלות ותשובות" title="כל מה שרציתם לדעת לפני שמתחילים" />
        <div className="divide-y divide-white/8 rounded-3xl border border-white/8 bg-coal">
          {faq.map((f) => (
            <details key={f.q} className="group px-6 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-bold">
                {f.q}
                <Icon name="plus" className="size-5 shrink-0 text-gold transition group-open:rotate-45" />
              </summary>
              <p className="pb-6 text-bone/80">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
