"use client";
import Image from "next/image";
import { useState } from "react";
import { track } from "@/lib/analytics";
import { useContent } from "../ContentProvider";
import { Reveal } from "../ui/Reveal";

/**
 * סרט התדמית. לא נטען עד לחיצה (חוסך נתונים ושומר על מהירות הדף), ואז מתנגן עם סאונד.
 * לרוחב במחשב, לאורך במובייל. בלי סרט מוגדר – האזור לא מוצג.
 */
export function Film() {
  const { content } = useContent();
  const { desktop, mobile } = content.media.film;
  const c = content.copy.film;
  const [playing, setPlaying] = useState<"desktop" | "mobile" | null>(null);
  if (!desktop && !mobile) return null;

  const play = () => {
    const narrow = window.matchMedia("(max-width: 767px)").matches;
    const which = narrow ? (mobile ? "mobile" : "desktop") : desktop ? "desktop" : "mobile";
    setPlaying(which);
    track("video_play", { video: "brand_film", format: which });
  };
  const item = playing === "mobile" ? mobile : playing === "desktop" ? desktop : null;

  const posterBtn = (m: typeof desktop, cls: string, aspect: string, sizes: string) =>
    m && (
      <button type="button" onClick={play} className={`group relative block w-full overflow-hidden bg-coal ${aspect} ${cls}`} aria-label={`הפעלת הסרט: ${m.alt}`}>
        {m.poster && <Image src={m.poster} alt="" fill sizes={sizes} className="object-cover opacity-80 transition duration-700 group-hover:scale-[1.03] group-hover:opacity-95" />}
        <span className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" aria-hidden="true" />
        <span className="absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold text-ink shadow-[0_0_0_10px_rgba(194,133,44,.18)] transition group-hover:scale-110 md:size-24" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="ms-1 size-8 md:size-9" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
        </span>
      </button>
    );

  return (
    <section id="film" className="bg-ink px-5 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mb-10 max-w-2xl md:mb-14">
          {c.eyebrow && <p className="mb-5 flex items-center gap-4 text-sm text-gold"><span className="h-px w-10 bg-gold/60" aria-hidden="true" />{c.eyebrow}</p>}
          {c.title && <h2 className="display text-[3.2rem] md:text-[5rem]">{c.title}</h2>}
          {c.sub && <p className="mt-5 text-lg font-light leading-relaxed text-bone/70">{c.sub}</p>}
        </Reveal>
        <Reveal>
          {item ? (
            <video key={playing} src={item.src} poster={item.poster || undefined} controls autoPlay playsInline preload="auto" aria-label={item.alt}
              className={`mx-auto block w-full bg-black ${playing === "mobile" ? "aspect-[9/16] max-w-md" : "aspect-video"}`}
              onEnded={() => track("video_complete", { video: "brand_film", format: playing ?? "" })} />
          ) : (
            <>
              {posterBtn(desktop ?? mobile, mobile ? "hidden md:block" : "", "aspect-video", "(max-width:1200px) 100vw, 1150px")}
              {mobile && posterBtn(mobile, "mx-auto max-w-md md:hidden", "aspect-[9/16]", "100vw")}
            </>
          )}
        </Reveal>
      </div>
    </section>
  );
}
