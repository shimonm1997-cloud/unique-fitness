"use client";
import { useAudience } from "../AudienceProvider";
import { audienceCopy } from "@/content/copy";
import { media } from "@/content/media";
import { MediaSlot } from "../ui/MediaSlot";
import { Button } from "../ui/Button";
import { AudienceToggle } from "./AudienceToggle";
import type { GoogleRating } from "@/lib/google-reviews";

/** עובדות אמיתיות בלבד (בריף + מחירון). דירוג Google מוצג רק כשהוא מחובר. */
function Facts({ rating }: { rating: GoogleRating | null }) {
  const items: { big: string; small: string; accent?: boolean }[] = [
    { big: "7 שנים", small: "יש מתאמנים שנמצאים עם שמעון", accent: true },
    { big: "עד 10", small: "מתאמנים באימון מודרך" },
    { big: "299 ₪", small: "חודש היכרות, במקום 400 ₪" },
    rating ? { big: rating.rating.toFixed(1), small: `${rating.count} ביקורות ב-Google` } : { big: "10%", small: "הנחה על כל מסלול ברכישה באתר" },
  ];
  return (
    <div className="relative z-10 border-y border-white/10 bg-ink/70 backdrop-blur-md">
      <ul className="mx-auto grid max-w-[1400px] grid-cols-2 md:grid-cols-4">
        {items.map((it, i) => (
          <li key={it.small} className={`px-5 py-6 md:px-10 md:py-8 ${i % 2 ? "border-r border-white/10" : ""} ${i > 1 ? "border-t border-white/10 md:border-t-0" : ""} ${i === 2 ? "md:border-r" : ""}`}>
            <p className={`display text-4xl md:text-5xl ${it.accent ? "text-gold" : ""}`}>{it.big}</p>
            <p className="mt-2 text-sm font-light text-bone/55">{it.small}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Hero({ rating }: { rating: GoogleRating | null }) {
  const { audience } = useAudience();
  const c = audienceCopy[audience].hero;
  return (
    <section className="relative isolate overflow-hidden">
      {/* תמונה: רקע מלא בנייד, צד שמאל עם דהייה במחשב */}
      <div className="absolute inset-0 -z-10 md:right-auto md:w-[58%]">
        <MediaSlot item={audience === "men" ? media.heroMen : media.heroWomen} priority label={`Hero – ${audienceCopy[audience].label}`} sizes="(max-width:768px) 100vw, 58vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/15 md:bg-gradient-to-l md:from-ink md:via-ink/25 md:to-ink/10" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      </div>
      <div className="pointer-events-none absolute inset-0 -z-10 glow-side" />

      <div className="mx-auto flex min-h-[calc(100svh-7rem)] max-w-[1400px] flex-col justify-end px-5 pb-10 pt-28 md:min-h-[calc(100svh-8.5rem)] md:items-start md:justify-center md:px-10 md:pb-14" key={audience}>
        <div className="md:w-[52%]">
          <AudienceToggle className="mb-6 animate-rise md:mb-10" />
          <p className="mb-4 flex items-center gap-4 text-sm text-gold animate-rise [animation-delay:60ms] md:mb-6">
            <span className="h-px w-10 bg-gold/70" aria-hidden="true" />{c.eyebrow}
          </p>
          <h1 className="display text-[4.8rem] md:text-[8rem] xl:text-[9.5rem] animate-rise [animation-delay:120ms]">
            {c.title}<span className="block text-gold">{c.titleAccent}</span>
          </h1>
          <p className="mt-5 max-w-md text-base font-light leading-relaxed text-bone/80 md:mt-8 md:text-xl text-pretty animate-rise [animation-delay:200ms]">{c.sub}</p>
          <div className="mt-7 flex flex-col sm:flex-row animate-rise [animation-delay:280ms] md:mt-10">
            <Button href="#plans" size="lg" cta="hero_join">הצטרפות ל-UNIQUE</Button>
            <span className="hidden sm:contents"><Button href="#method" size="lg" variant="ghost" arrow={false} cta="hero_meet" className="sm:border-r-0">איך זה עובד</Button></span>
          </div>
        </div>
      </div>
      <Facts rating={rating} />
    </section>
  );
}
