import Image from "next/image";
import { gallery } from "@/content/media";
import { SectionHead } from "../ui/SectionHead";
import { Reveal } from "../ui/Reveal";

/** "המקום" — המתחם האמיתי, מקצה לקצה. */
export function Gallery() {
  if (!gallery.length) return null;
  return (
    <section id="gallery" aria-labelledby="gallery-h" className="theme-light pb-24 md:pb-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <SectionHead index="05" eyebrow="המקום" title={<span id="gallery-h">מתחם לאימוני כוח. <span className="text-gold">בלי הליכון אחד.</span></span>} sub="מוטות, מתקני כוח ומשקולות חופשיות. כל מה שצריך כדי להתחזק – ושום דבר שלא." />
      </div>
      <Reveal className="grid grid-cols-2 gap-1 md:grid-cols-4">
        {gallery.map((g) => (
          <div key={g.src} className="relative aspect-[3/4] overflow-hidden">
            <Image src={g.src} alt={g.alt} fill sizes="(max-width:768px) 50vw, 25vw" className="object-cover transition duration-[1.2s] hover:scale-[1.04]" style={{ objectPosition: g.position }} />
          </div>
        ))}
      </Reveal>
    </section>
  );
}
