"use client";
import { useState } from "react";
import { useAudience } from "../AudienceProvider";
import { audienceCopy, method } from "@/content/copy";
import { media } from "@/content/media";
import { SectionHead } from "../ui/SectionHead";
import { Reveal } from "../ui/Reveal";
import { MediaSlot } from "../ui/MediaSlot";
import { Button } from "../ui/Button";

export function Method() {
  const { audience } = useAudience();
  const a = audienceCopy[audience];
  const [i, setI] = useState(0);
  const step = method[i];
  return (
    <section id="method" className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10 md:right-auto md:w-1/2">
        <MediaSlot item={media.method} label="השיטה – אימון" />
        <div className="absolute inset-0 bg-ink/70 md:bg-transparent md:bg-gradient-to-l md:from-ink md:via-ink/20 md:to-transparent" />
      </div>
      <div className="mx-auto flex max-w-[1400px] justify-start px-5 py-28 md:px-10 md:py-40">
        <div className="md:w-1/2 md:pe-6">
          <SectionHead index="02" eyebrow="השיטה" title={<>ככה זה <span className="text-gold">עובד.</span></>} sub={<><span className="block font-medium text-bone">{a.solutionTitle}</span><span className="mt-2 block">{a.solutionSub}</span></>} className="mb-12!" />

          <Reveal>
            <div key={i} className="animate-rise" aria-live="polite">
              <p className="display outline-gold text-right text-[7rem] md:text-[9rem]" dir="ltr">0{i + 1}</p>
              <h3 className="display mt-2 text-5xl md:text-6xl">{step.title}</h3>
              <p className="mt-5 max-w-lg text-lg font-light leading-relaxed text-bone/75">{step.text}</p>
            </div>
            <div role="tablist" aria-label="שלבי השיטה" className={`mt-10 grid gap-4`} style={{ gridTemplateColumns: `repeat(${method.length}, minmax(0, 1fr))` }}>
              {method.map((m, k) => (
                <button key={m.title} role="tab" aria-selected={k === i} onClick={() => setI(k)}
                  className={`border-t-2 pt-3 text-start text-sm transition ${k === i ? "border-gold text-bone" : "border-white/15 text-bone/45 hover:text-bone/80"}`}>
                  {m.title}
                </button>
              ))}
            </div>
          </Reveal>

          <Reveal className="mt-12 border border-gold/30 bg-ink/60 backdrop-blur-sm">
            {a.schedule.map((s, k) => (
              <div key={s.title} className={`p-6 md:p-7 ${k ? "border-t border-gold/20" : ""}`}>
                <h3 className="text-lg font-bold text-gold-hi">{s.title}</h3>
                <p className="mt-1.5 font-light leading-relaxed text-bone/75">{s.text}</p>
              </div>
            ))}
          </Reveal>
          <div className="mt-10"><Button href="#plans" cta="method_join">אני רוצה להצטרף</Button></div>
        </div>
      </div>
    </section>
  );
}
