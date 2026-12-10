"use client";
import { useRef } from "react";
import Image from "next/image";
import type { GoogleRating } from "@/lib/google-reviews";
import { testimonials } from "@/content/testimonials";
import { site } from "@/content/site";
import { useAudience } from "../AudienceProvider";
import { SectionHead } from "../ui/SectionHead";
import { Reveal } from "../ui/Reveal";
import { Icon } from "../ui/Icon";

function Stars({ n }: { n: number }) {
  return (
    <span className="flex text-gold" aria-label={`${n} מתוך 5 כוכבים`}>
      {[1, 2, 3, 4, 5].map((i) => <Icon key={i} name="star" filled={i <= Math.round(n)} className="size-4" />)}
    </span>
  );
}

/** מוצג רק תוכן אמיתי: דירוג/ביקורות מ-Google API, והמלצות מאושרות מ-content/testimonials.ts. */
export function SocialProof({ rating }: { rating: GoogleRating | null }) {
  const { audience } = useAudience();
  const scroller = useRef<HTMLDivElement>(null);
  const own = testimonials.filter((t) => t.audience === audience);
  const list = own.length ? own : testimonials;
  if (!rating && list.length === 0) {
    if (process.env.NODE_ENV === "production") return null;
    return (
      <section id="proof" className="py-16"><p className="mx-auto max-w-xl rounded-2xl border border-dashed border-gold/40 p-6 text-center text-sm text-gold-hi">
        TODO: אזור ההמלצות מוסתר עד שיחוברו Google Places (GOOGLE_PLACES_API_KEY + GOOGLE_PLACE_ID) או יתווספו המלצות ל-src/content/testimonials.ts
      </p></section>
    );
  }
  const reviewsUrl = site.contact.googleReviews ?? rating?.mapsUri;
  const move = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * -340, behavior: "smooth" });

  return (
    <section id="proof" className="py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHead eyebrow="מתאמנים מספרים" title="התוצאות מדברות בעד עצמן" />
        {rating && (
          <Reveal className="mx-auto mb-12 flex max-w-md flex-col items-center gap-2 rounded-3xl border border-white/8 bg-coal p-7 text-center">
            <span className="font-display text-6xl font-bold text-gold-grad" dir="ltr">{rating.rating.toFixed(1)}</span>
            <Stars n={rating.rating} />
            <p className="text-mute">{rating.count} ביקורות ב-Google</p>
            {reviewsUrl && <a href={reviewsUrl} target="_blank" rel="noopener noreferrer" className="mt-1 text-sm text-gold underline-offset-4 hover:underline">לכל הביקורות ב-Google</a>}
          </Reveal>
        )}

        {list.length > 0 && (
          <div className="mb-14 grid gap-5 md:grid-cols-3">
            {list.map((t) => (
              <Reveal key={t.name + t.quote.slice(0, 12)} className="overflow-hidden rounded-3xl border border-white/8 bg-coal">
                {t.video ? (
                  <video className="aspect-[4/5] w-full object-cover" src={t.video} poster={t.poster} controls playsInline preload="none" />
                ) : t.image ? (
                  <div className="relative aspect-[4/5]"><Image src={t.image} alt={t.name} fill className="object-cover" sizes="(max-width:768px) 100vw, 33vw" /></div>
                ) : null}
                <figure className="p-6">
                  <blockquote className="text-bone/90">״{t.quote}״</blockquote>
                  {t.story && <p className="mt-3 text-sm text-mute">{t.story}</p>}
                  <figcaption className="mt-4 text-sm"><b>{t.name}</b>{t.meta && <span className="text-mute"> · {t.meta}</span>}</figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        )}

        {rating && rating.reviews.length > 0 && (
          <div className="relative">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-mute">ביקורות מ-Google</p>
              <div className="flex gap-2">
                <button onClick={() => move(-1)} aria-label="הקודם" className="grid size-10 place-items-center rounded-full border border-white/15 hover:border-gold"><Icon name="arrow" className="size-4 rotate-180" /></button>
                <button onClick={() => move(1)} aria-label="הבא" className="grid size-10 place-items-center rounded-full border border-white/15 hover:border-gold"><Icon name="arrow" className="size-4" /></button>
              </div>
            </div>
            <div ref={scroller} className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none]">
              {rating.reviews.map((r, i) => (
                <article key={i} className="w-[85%] shrink-0 snap-start rounded-3xl border border-white/8 bg-coal p-6 sm:w-80">
                  <div className="flex items-center gap-3">
                    {r.photoUri && <Image src={r.photoUri} alt="" width={40} height={40} className="rounded-full" unoptimized />}
                    <div>
                      {r.authorUri ? <a href={r.authorUri} target="_blank" rel="noopener noreferrer" className="font-bold hover:text-gold-hi">{r.author}</a> : <b>{r.author}</b>}
                      <p className="text-xs text-mute">{r.when}</p>
                    </div>
                  </div>
                  <div className="mt-3"><Stars n={r.rating} /></div>
                  <p className="mt-3 line-clamp-6 text-sm text-bone/85">{r.text}</p>
                  <p className="mt-4 text-[11px] text-mute">פורסם ב-Google</p>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
