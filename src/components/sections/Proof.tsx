"use client";
import { useRef } from "react";
import Image from "next/image";
import type { Testimonial } from "@/catalog/types";
import { forScope } from "@/catalog/select";
import type { GoogleRating } from "@/lib/google-reviews";
import { site } from "@/content/site";
import { useAudience } from "../AudienceProvider";
import { useContent } from "../ContentProvider";
import { SectionHead } from "../ui/SectionHead";
import { Reveal } from "../ui/Reveal";
import { Icon } from "../ui/Icon";

/**
 * הוכחה חברתית: סיפורי הצלחה, סרטוני המלצה וביקורות Google.
 * מוצג רק תוכן אמיתי: המלצה מוצגת רק אם היא פעילה ויש אישור פרסום מהמתאמן/ת;
 * ביקורות Google רק כשה-API מחובר. אזור בלי תוכן לא מוצג בכלל.
 */

function usePublished(): Testimonial[] {
  const { audience } = useAudience();
  const { content } = useContent();
  return forScope(content.testimonials.filter((t) => t.active && t.consent), audience);
}

function DevNote({ id, children }: { id: string; children: string }) {
  if (process.env.NODE_ENV === "production") return null;
  return (
    <section id={id} className="py-10">
      <p className="mx-auto max-w-xl border border-dashed border-gold/40 p-5 text-center text-sm text-gold-hi">{children}</p>
    </section>
  );
}

function Stars({ n }: { n: number }) {
  return (
    <span className="flex text-gold" aria-label={`${n} מתוך 5 כוכבים`}>
      {[1, 2, 3, 4, 5].map((i) => <Icon key={i} name="star" filled={i <= Math.round(n)} className="size-4" />)}
    </span>
  );
}

/** 6. סיפורי הצלחה ועדויות. */
export function Stories() {
  const list = usePublished().filter((t) => !t.video);
  if (!list.length) return <DevNote id="stories">סיפורי הצלחה: יוצגו כאן אחרי הוספת המלצות מאושרות בממשק הניהול (/admin/site → המלצות).</DevNote>;
  return (
    <section id="stories" className="py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <SectionHead index="06" eyebrow="סיפורי הצלחה" title="התוצאות מדברות." />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {list.map((t, i) => (
            <Reveal key={t.id} delay={(i % 3) * 70} className="flex flex-col overflow-hidden border border-bone/10 bg-coal">
              {t.image && (
                <div className="relative aspect-[4/5]">
                  <Image src={t.image} alt={t.name} fill className="object-cover" sizes="(max-width:768px) 100vw, 33vw" unoptimized={t.image.startsWith("https://")} />
                </div>
              )}
              <figure className="flex flex-1 flex-col p-7">
                <span className="display text-6xl leading-none text-gold" aria-hidden="true">״</span>
                <blockquote className="-mt-4 text-lg leading-relaxed text-bone/90">{t.quote}</blockquote>
                {t.story && <p className="mt-4 font-light leading-relaxed text-bone/65">{t.story}</p>}
                <figcaption className="mt-auto pt-6 text-sm"><b>{t.name}</b>{t.meta && <span className="text-mute"> · {t.meta}</span>}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** 7. סרטוני המלצה. */
export function VideoTestimonials() {
  const list = usePublished().filter((t) => t.video);
  if (!list.length) return <DevNote id="videos">סרטוני המלצה: יוצגו כאן אחרי העלאת סרטונים מאושרים וחיבורם בממשק הניהול.</DevNote>;
  return (
    <section id="videos" className="surface py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <SectionHead eyebrow="מתאמנים מספרים" title="תשמעו מהם." />
        <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
          {list.map((t) => (
            <figure key={t.id} className="w-[78%] shrink-0 snap-start sm:w-[45%] md:w-auto">
              <video className="aspect-[9/16] w-full bg-ink object-cover" src={t.video} poster={t.poster || undefined} controls playsInline preload="none" aria-label={`המלצה של ${t.name}`} />
              <figcaption className="mt-4">
                <p className="text-bone/90">״{t.quote}״</p>
                <p className="mt-2 text-sm"><b>{t.name}</b>{t.meta && <span className="text-mute"> · {t.meta}</span>}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/** 8. ביקורות Google (דרך Places API בלבד – לא ממציאים דירוג). */
export function GoogleReviews({ rating }: { rating: GoogleRating | null }) {
  const scroller = useRef<HTMLDivElement>(null);
  if (!rating) return <DevNote id="reviews">ביקורות Google: יוצגו אחרי חיבור GOOGLE_PLACES_API_KEY + GOOGLE_PLACE_ID.</DevNote>;
  const reviewsUrl = site.contact.googleReviews ?? rating.mapsUri;
  const move = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * -340, behavior: "smooth" });
  return (
    <section id="reviews" className="py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <div className="mb-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHead eyebrow="ביקורות Google" title="מה כותבים עלינו." className="mb-0!" />
          <div className="flex items-center gap-5">
            <span className="font-num text-6xl text-gold" dir="ltr">{rating.rating.toFixed(1)}</span>
            <div>
              <Stars n={rating.rating} />
              <p className="mt-1 text-sm text-mute">{rating.count} ביקורות ב-Google</p>
              {reviewsUrl && <a href={reviewsUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-gold underline-offset-4 hover:underline">לכל הביקורות</a>}
            </div>
          </div>
        </div>
        {rating.reviews.length > 0 && (
          <>
            <div className="mb-4 flex justify-end gap-2">
              <button onClick={() => move(-1)} aria-label="הקודם" className="grid size-11 place-items-center border border-bone/15 hover:border-gold"><Icon name="arrow" className="size-4 rotate-180" /></button>
              <button onClick={() => move(1)} aria-label="הבא" className="grid size-11 place-items-center border border-bone/15 hover:border-gold"><Icon name="arrow" className="size-4" /></button>
            </div>
            <div ref={scroller} className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none]">
              {rating.reviews.map((r, i) => (
                <article key={i} className="w-[85%] shrink-0 snap-start border border-bone/10 bg-coal p-6 sm:w-80">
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
          </>
        )}
      </div>
    </section>
  );
}
