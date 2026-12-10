import Image from "next/image";
import { gallery } from "@/content/media";
import { SectionHead } from "../ui/SectionHead";
import { Reveal } from "../ui/Reveal";

/** "המקום" — מראה את המתחם האמיתי: מוטות, מתקני כוח, משקולות. בלי הליכונים. */
export function Gallery() {
  if (!gallery.length) return null;
  return (
    <section aria-labelledby="gallery-h" className="py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHead eyebrow="המקום" title={<span id="gallery-h">מתחם לאימוני כוח. <span className="text-gold-grad">בלי הליכון אחד.</span></span>} sub="מוטות, מתקני כוח ומשקולות חופשיות. כל מה שצריך כדי להתחזק – ושום דבר שלא." />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {gallery.map((g, i) => (
            <Reveal key={g.src} delay={i * 80} className={`relative overflow-hidden rounded-3xl border border-white/8 ${i % 2 ? "md:mt-10" : ""}`}>
              <div className="relative aspect-[3/4]">
                <Image src={g.src} alt={g.alt} fill sizes="(max-width:768px) 50vw, 25vw" className="object-cover transition duration-700 hover:scale-105" style={{ objectPosition: g.position }} />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
