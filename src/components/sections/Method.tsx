"use client";
import { useAudience } from "../AudienceProvider";
import { audienceCopy, method } from "@/content/copy";
import { media } from "@/content/media";
import { SectionHead } from "../ui/SectionHead";
import { Reveal } from "../ui/Reveal";
import { MediaSlot } from "../ui/MediaSlot";

export function Method() {
  const { audience } = useAudience();
  const a = audienceCopy[audience];
  return (
    <section id="method" className="bg-coal md:grid md:grid-cols-2">
      <div className="px-5 py-28 md:px-10 md:py-40 lg:px-16">
        <SectionHead index="02" eyebrow="השיטה" title={a.solutionTitle} sub={a.solutionSub} className="mb-14! md:mb-16!" />
        <ol>
          {method.map((m, i) => (
            <Reveal as="li" key={m.title} delay={i * 80} className="grid grid-cols-[3.5rem_1fr] gap-4 border-t border-white/10 py-8">
              <span className="font-num text-lg text-gold" dir="ltr">0{i + 1}</span>
              <div>
                <h3 className="text-2xl font-bold">{m.title}</h3>
                <p className="mt-2 text-lg font-light leading-relaxed text-bone/65">{m.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
        <Reveal className="mt-12 border border-gold/30">
          {a.schedule.map((s, i) => (
            <div key={s.title} className={`p-6 md:p-7 ${i ? "border-t border-gold/20" : ""}`}>
              <h3 className="text-lg font-bold text-gold-hi">{s.title}</h3>
              <p className="mt-1.5 font-light leading-relaxed text-bone/75">{s.text}</p>
            </div>
          ))}
        </Reveal>
      </div>
      <div className="relative min-h-[70svh] md:min-h-full">
        <div className="md:sticky md:top-0 md:h-[100svh]">
          <div className="absolute inset-0 md:relative md:h-full">
            <MediaSlot item={media.method} label="השיטה – אימון" />
          </div>
        </div>
      </div>
    </section>
  );
}
