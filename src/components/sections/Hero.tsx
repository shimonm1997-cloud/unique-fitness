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
  return (
    <section className="grain relative flex min-h-[100svh] items-end overflow-hidden pb-14 pt-28 md:items-center md:pb-0">
      <div className="absolute inset-0 md:right-auto md:w-[55%]">
        <MediaSlot item={audience === "men" ? media.heroMen : media.heroWomen} priority label={`Hero – ${audienceCopy[audience].label}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/25 md:bg-gradient-to-l md:from-ink md:via-ink/30 md:to-transparent" />
      </div>
      <div className="relative mx-auto w-full max-w-7xl px-5">
        <div className="max-w-2xl" key={audience}>
          <AudienceToggle className="mb-8 animate-rise" />
          <p className="mb-4 text-sm font-semibold tracking-[.2em] text-gold animate-rise [animation-delay:80ms]">{c.eyebrow}</p>
          <h1 className="text-6xl font-black leading-[.95] md:text-8xl animate-rise [animation-delay:140ms]">
            {c.title} <span className="block text-gold-grad">{c.titleAccent}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-bone/80 md:text-xl text-pretty animate-rise [animation-delay:220ms]">{c.sub}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row animate-rise [animation-delay:300ms]">
            <Button href="#plans" size="lg" cta="hero_join">הצטרפות ל-UNIQUE</Button>
            <Button href="#method" size="lg" variant="ghost" cta="hero_meet">בואו להכיר אותנו</Button>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-bone/70 animate-rise [animation-delay:380ms]">
            {rating && <GoogleRatingBadge rating={rating} />}
            <span>חודש היכרות ללא התחייבות</span>
            <span className="text-gold">·</span>
            <span>10% הנחה ברכישה באתר</span>
          </div>
        </div>
      </div>
    </section>
  );
}
