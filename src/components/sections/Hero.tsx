"use client";
import { useAudience } from "../AudienceProvider";
import { audienceCopy } from "@/content/copy";
import { media } from "@/content/media";
import { MediaSlot } from "../ui/MediaSlot";
import { Button } from "../ui/Button";
import { AudienceToggle } from "./AudienceToggle";
import { GoogleRatingBadge } from "./GoogleRatingBadge";
import type { GoogleRating } from "@/lib/google-reviews";

export function Hero({ rating }: { rating: GoogleRating | null }) {
  const { audience } = useAudience();
  const c = audienceCopy[audience].hero;
  const facts = ["חודש היכרות ללא התחייבות", "10% הנחה ברכישה באתר", "מתחמי גברים ונשים בהפרדה מלאה"];
  return (
    <section className="relative isolate min-h-[100svh] md:grid md:grid-cols-2">
      {/* טקסט — בצד ימין */}
      <div className="relative z-10 flex min-h-[100svh] flex-col justify-end px-5 pb-10 pt-28 md:justify-center md:px-10 md:pb-16 lg:px-16" key={audience}>
        <AudienceToggle className="mb-6 animate-rise md:mb-10" />
        <p className="mb-4 flex items-center gap-4 text-sm text-gold animate-rise [animation-delay:60ms] md:mb-6">
          <span className="h-px w-10 bg-gold/60" aria-hidden="true" />{c.eyebrow}
        </p>
        <h1 className="display text-[4.8rem] md:text-[8.5rem] xl:text-[10.5rem] animate-rise [animation-delay:120ms]">
          {c.title}<span className="block text-gold">{c.titleAccent}</span>
        </h1>
        <p className="mt-5 max-w-md text-base font-light leading-relaxed text-bone/80 md:mt-8 md:text-xl text-pretty animate-rise [animation-delay:200ms]">{c.sub}</p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row animate-rise [animation-delay:280ms] md:mt-10">
          <Button href="#plans" size="lg" cta="hero_join">הצטרפות ל-UNIQUE</Button>
          <span className="hidden sm:contents"><Button href="#method" size="lg" variant="ghost" arrow={false} cta="hero_meet">איך זה עובד</Button></span>
        </div>
        <ul className="mt-12 hidden flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-6 text-sm text-bone/60 sm:flex animate-rise [animation-delay:360ms]">
          {rating && <li><GoogleRatingBadge rating={rating} /></li>}
          {facts.map((f) => <li key={f} className="flex items-center gap-2"><span className="size-1 bg-gold" aria-hidden="true" />{f}</li>)}
        </ul>
      </div>
      {/* תמונה — בצד שמאל במחשב, רקע מלא בנייד */}
      <div className="absolute inset-0 -z-10 md:relative md:inset-auto md:z-0 md:min-h-[100svh]">
        <MediaSlot item={audience === "men" ? media.heroMen : media.heroWomen} priority label={`Hero – ${audienceCopy[audience].label}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-ink/20 md:hidden" />
        <div className="absolute inset-y-0 right-0 hidden w-40 bg-gradient-to-l from-ink to-transparent md:block" />
      </div>
    </section>
  );
}
