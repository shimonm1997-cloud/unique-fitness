"use client";
import { forScope } from "@/catalog/select";
import { useAudience } from "../AudienceProvider";
import { useContent } from "../ContentProvider";
import { SectionHead } from "../ui/SectionHead";
import { Icon } from "../ui/Icon";

/** 10. שאלות ותשובות – כלליות + ייעודיות למתחם שנבחר. */
export function Faq() {
  const { audience } = useAudience();
  const { content, t } = useContent();
  const items = forScope(content.faq, audience);
  if (!items.length) return null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: t(f.a) } })),
  };
  return (
    <section id="faq" className="py-28 md:py-40">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 md:px-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <SectionHead index="08" eyebrow="שאלות ותשובות" title="לפני שמתחילים." className="lg:sticky lg:top-28 lg:self-start" />
        <div className="border-b border-bone/10">
          {items.map((f) => (
            <details key={f.q} className="group border-t border-bone/10 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-semibold md:text-xl">
                {f.q}
                <Icon name="plus" className="size-5 shrink-0 text-gold transition duration-300 group-open:rotate-45" />
              </summary>
              <p className="max-w-2xl pb-7 text-lg font-light leading-relaxed text-bone/70">{t(f.a)}</p>
            </details>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </section>
  );
}
