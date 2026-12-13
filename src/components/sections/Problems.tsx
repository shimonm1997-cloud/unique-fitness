"use client";
import { useAudience } from "../AudienceProvider";
import { audienceCopy } from "@/content/copy";
import { SectionHead } from "../ui/SectionHead";
import { Reveal } from "../ui/Reveal";

export function Problems() {
  const { audience } = useAudience();
  const p = audienceCopy[audience].problems;
  return (
    <section className="theme-light py-28 md:py-40" aria-labelledby="problems-h">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <SectionHead index="01" eyebrow="מכירים את זה?" title={<span id="problems-h">{p.title}</span>} />
        <div className="grid gap-x-16 md:grid-cols-2">
          {p.items.map((it, i) => (
            <Reveal key={it.title} delay={(i % 2) * 80} className="grid grid-cols-[3.5rem_1fr] gap-4 border-t border-bone/10 py-8 md:py-10">
              <span className="font-num text-lg text-gold" dir="ltr">0{i + 1}</span>
              <div>
                <h3 className="text-2xl font-bold md:text-[1.7rem]">{it.title}</h3>
                <p className="mt-3 text-lg font-light leading-relaxed text-bone/65">{it.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
