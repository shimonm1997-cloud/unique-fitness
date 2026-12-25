"use client";
import Image from "next/image";
import { useAudience } from "../AudienceProvider";
import { useContent } from "../ContentProvider";
import { SectionHead } from "../ui/SectionHead";
import { Reveal } from "../ui/Reveal";

/** חוויית האימון והציוד. מציג רק תמונות מהמתחם שנבחר (לא מערבבים בין המתחמים). */
export function Gallery() {
  const { audience } = useAudience();
  const { content } = useContent();
  const e = content.copy.experience;
  const photos = content.media.gallery[audience];
  return (
    <section id="gallery" aria-labelledby="gallery-h" className="surface pb-24 pt-24 md:pb-32 md:pt-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <SectionHead index="04" eyebrow="חוויית האימון" title={<span id="gallery-h">{e.title}</span>} sub={e.sub} />
        {e.points.length > 0 && (
          <div className="mb-16 grid gap-x-12 md:grid-cols-3">
            {e.points.map((p, i) => (
              <Reveal key={p.title} delay={i * 70} className="border-t border-bone/10 py-7">
                <h3 className="text-xl font-bold">{p.title}</h3>
                <p className="mt-2 font-light leading-relaxed text-bone/65">{p.text}</p>
              </Reveal>
            ))}
          </div>
        )}
      </div>
      {photos.length > 0 && (
        <Reveal className={`grid grid-cols-2 gap-1 ${photos.length % 3 === 0 && photos.length % 4 !== 0 ? "md:grid-cols-3" : "md:grid-cols-4"}`} key={audience}>
          {photos.map((g) => (
            <div key={g.src} className="relative aspect-[3/4] overflow-hidden">
              <Image src={g.src} alt={g.alt} fill sizes="(max-width:768px) 50vw, 25vw" unoptimized={g.src.startsWith("https://")}
                className="object-cover transition duration-[1.2s] hover:scale-[1.04]" style={{ objectPosition: g.position }} />
            </div>
          ))}
        </Reveal>
      )}
    </section>
  );
}
