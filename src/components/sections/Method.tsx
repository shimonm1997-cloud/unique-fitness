"use client";
import { useAudience } from "../AudienceProvider";
import { audienceCopy, method } from "@/content/copy";
import { media } from "@/content/media";
import { SectionHead } from "../ui/SectionHead";
import { Reveal } from "../ui/Reveal";
import { MediaSlot } from "../ui/MediaSlot";
import { Icon } from "../ui/Icon";

const icons = ["split", "clock", "chart"];

export function Method() {
  const { audience } = useAudience();
  const a = audienceCopy[audience];
  return (
    <section id="method" className="relative overflow-hidden border-y border-white/5 bg-coal py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHead eyebrow="השיטה של יוניק" title={a.solutionTitle} sub={a.solutionSub} />
        <div className="grid items-stretch gap-6 lg:grid-cols-[1.1fr_1fr]">
          <ol className="grid gap-4">
            {method.map((m, i) => (
              <Reveal as="li" key={m.title} delay={i * 100} className="flex gap-5 rounded-3xl border border-white/8 bg-ink/60 p-6">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gold-grad text-ink"><Icon name={icons[i]} className="size-6" /></span>
                <div>
                  <h3 className="text-xl font-bold"><span className="text-gold">{i + 1}.</span> {m.title}</h3>
                  <p className="mt-1.5 text-mute">{m.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
          <Reveal className="relative min-h-80 overflow-hidden rounded-3xl border border-white/8">
            <MediaSlot item={media.method} label="השיטה – אימון / אפליקציה" />
          </Reveal>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {a.schedule.map((s) => (
            <Reveal key={s.title} className="rounded-3xl border border-gold/20 bg-gradient-to-br from-gold/10 to-transparent p-6">
              <h3 className="text-lg font-bold text-gold-hi">{s.title}</h3>
              <p className="mt-1.5 text-bone/80">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
