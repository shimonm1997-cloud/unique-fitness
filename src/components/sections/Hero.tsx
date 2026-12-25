"use client";
import { useAudience } from "../AudienceProvider";
import { useContent } from "../ContentProvider";
import { AUDIENCES } from "@/catalog/schema";
import { MediaSlot } from "../ui/MediaSlot";
import { Button } from "../ui/Button";
import type { GoogleRating } from "@/lib/google-reviews";

/** עובדות קצרות מתוך התוכן (מחירים מחושבים מהמחירון). דירוג Google מחליף את התא האחרון רק כשהוא מחובר. */
function Facts({ rating }: { rating: GoogleRating | null }) {
  const { content, t } = useContent();
  const items = content.copy.facts.map((f) => ({ big: t(f.big), small: t(f.small) }));
  if (rating && items.length) items[items.length - 1] = { big: rating.rating.toFixed(1), small: `${rating.count} ביקורות ב-Google` };
  if (!items.length) return null;
  return (
    <div className="relative z-10 border-y border-bone/10 bg-ink/75 backdrop-blur-md">
      <ul className="mx-auto grid max-w-[1400px] grid-cols-2 md:grid-cols-4">
        {items.map((it, i) => (
          <li key={i} className={`px-5 py-6 md:px-10 md:py-8 ${i % 2 ? "border-r border-bone/10" : ""} ${i > 1 ? "border-t border-bone/10 md:border-t-0" : ""} ${i === 2 ? "md:border-r" : ""}`}>
            <p className={`display text-4xl md:text-5xl ${i === 0 ? "text-gold" : ""}`}>{it.big}</p>
            <p className="mt-2 text-sm font-light text-bone/65">{it.small}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** בחירת מתחם – שלב מרכזי במשפך: תוכן, תמונות ומסלולים מתאימים את עצמם לבחירה. */
function CompoundChoice() {
  const { audience, setAudience } = useAudience();
  const { content } = useContent();
  return (
    <div role="radiogroup" aria-label="בחירת מתחם" className="grid grid-cols-2 border border-bone/20 bg-ink/40 backdrop-blur-sm sm:inline-grid sm:min-w-96">
      {AUDIENCES.map((a) => (
        <button key={a} role="radio" aria-checked={audience === a} onClick={() => setAudience(a, "hero")}
          className={`h-14 px-5 font-display text-[1.45rem] font-bold tracking-wide transition-colors ${audience === a ? "bg-bone text-ink" : "text-bone/70 hover:text-bone"}`}>
          {content.copy[a].label}
        </button>
      ))}
    </div>
  );
}

export function Hero({ rating }: { rating: GoogleRating | null }) {
  const { audience } = useAudience();
  const { content } = useContent();
  const c = content.copy[audience].hero;
  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10 md:right-auto md:w-[58%]">
        <MediaSlot item={content.media.hero[audience]} priority label={`Hero – ${content.copy[audience].label}`} sizes="(max-width:768px) 160vw, 58vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/15 md:bg-gradient-to-l md:from-ink md:via-ink/25 md:to-ink/10" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      </div>
      <div className="pointer-events-none absolute inset-0 -z-10 glow-side" />
      <div aria-hidden="true" className="phoenix-mark pointer-events-none absolute -left-24 top-24 -z-10 hidden aspect-square w-[34rem] opacity-[.05] md:block" />

      <div className="mx-auto flex min-h-[calc(100svh-7rem)] max-w-[1400px] flex-col justify-end px-5 pb-10 pt-28 md:min-h-[calc(100svh-8.5rem)] md:items-start md:justify-center md:px-10 md:pb-14">
        <div className="md:w-[52%]">
          <div className="mb-7 animate-rise md:mb-10"><CompoundChoice /></div>
          <div key={audience}>
            <p className="mb-4 flex items-center gap-4 text-sm text-gold animate-rise [animation-delay:60ms] md:mb-6">
              <span className="h-px w-10 bg-gold/70" aria-hidden="true" />{c.eyebrow}
            </p>
            <h1 className="display text-[4.8rem] md:text-[8rem] xl:text-[9.5rem] animate-rise [animation-delay:120ms]">
              {c.title}{c.titleAccent && <span className="block text-gold">{c.titleAccent}</span>}
            </h1>
            <p className="mt-5 max-w-md text-base font-light leading-relaxed text-bone/80 md:mt-8 md:text-xl text-pretty animate-rise [animation-delay:200ms]">{c.sub}</p>
          </div>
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
