"use client";
import { useAudience } from "../AudienceProvider";
import { audienceCopy } from "@/content/copy";
import { SectionHead } from "../ui/SectionHead";
import { Reveal } from "../ui/Reveal";

export function Problems() {
  const { audience } = useAudience();
  const p = audienceCopy[audience].problems;
  return (
    <section className="relative py-24 md:py-32" aria-labelledby="problems-h">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHead eyebrow="מכירים את זה?" title={<span id="problems-h">{p.title}</span>} />
        <div className="grid gap-4 md:grid-cols-2">
          {p.items.map((it, i) => (
            <Reveal key={it.title} delay={i * 80} className="group rounded-3xl border border-white/8 bg-coal p-7 transition hover:border-gold/40">
              <span className="font-display text-sm text-gold/70" dir="ltr">0{i + 1}</span>
              <h3 className="mt-2 text-xl font-bold">{it.title}</h3>
              <p className="mt-2 text-mute">{it.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
