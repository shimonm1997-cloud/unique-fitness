"use client";
import { visiblePlans } from "@/catalog/select";
import { useAudience } from "../AudienceProvider";
import { useContent } from "../ContentProvider";
import { Button } from "../ui/Button";
import { MediaSlot } from "../ui/MediaSlot";
import { Reveal } from "../ui/Reveal";
import { PlanButton } from "./PlanButton";

/** 11. סיום – הנעה ברורה להצטרפות. */
export function FinalCta() {
  const { audience } = useAudience();
  const { content, t } = useContent();
  const f = content.copy.finalCta;
  const trial = visiblePlans(content, audience).find((p) => p.family === "trial");
  return (
    <section className="relative isolate overflow-hidden py-36 md:py-52">
      <div className="absolute inset-0 -z-10"><MediaSlot item={content.media.finalCta} label="סיום" sizes="100vw" /></div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-l from-ink via-ink/80 to-ink/45" />
      <Reveal className="mx-auto max-w-[1400px] px-5 md:px-10">
        <h2 className="display max-w-4xl text-[4rem] md:text-[8rem]">{f.title} {f.titleAccent && <span className="block text-gold">{f.titleAccent}</span>}</h2>
        {f.sub && <p className="mt-8 max-w-xl text-lg font-light leading-relaxed text-bone/80 md:text-xl">{t(f.sub)}</p>}
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          {trial && <PlanButton plan={trial} size="lg" place="final" label={`מתחילים ${trial.shortName}`} />}
          <Button href="#plans" size="lg" variant={trial ? "ghost" : "gold"} arrow={!trial} cta="final_plans">לכל המסלולים</Button>
        </div>
      </Reveal>
    </section>
  );
}
