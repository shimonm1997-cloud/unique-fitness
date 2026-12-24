"use client";
import { useContent } from "../ContentProvider";
import { Reveal } from "../ui/Reveal";

/** הפניקס – הסמל והערכים של המותג. */
export function Brand() {
  const { content } = useContent();
  const b = content.copy.brand;
  return (
    <section id="brand" aria-labelledby="brand-h" className="relative isolate overflow-hidden py-28 md:py-40">
      <div aria-hidden="true" className="phoenix-mark pointer-events-none absolute left-1/2 top-1/2 -z-10 aspect-square w-[44rem] max-w-[120vw] -translate-x-1/2 -translate-y-1/2 opacity-[.06]" />
      <div className="mx-auto max-w-[1400px] px-5 text-center md:px-10">
        <Reveal>
          <div aria-hidden="true" className="phoenix-mark mx-auto mb-8 size-20 md:size-24" />
          {b.eyebrow && <p className="text-sm tracking-wide text-gold">{b.eyebrow}</p>}
          <h2 id="brand-h" className="display mt-4 text-[4rem] md:text-[7rem]">{b.title}</h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg font-light leading-relaxed text-bone/75 text-pretty md:text-xl">{b.text}</p>
        </Reveal>
        {b.pillars.length > 0 && (
          <div className="mx-auto mt-16 grid max-w-5xl grid-cols-2 border-t border-bone/10 md:mt-20 md:grid-cols-4">
            {b.pillars.map((p, i) => (
              <Reveal key={p.title} delay={i * 70} className={`px-4 py-8 md:py-10 ${i % 2 ? "border-r border-bone/10" : ""} ${i > 1 ? "border-t border-bone/10 md:border-t-0" : ""} ${i === 2 ? "md:border-r" : ""}`}>
                <h3 className="display text-4xl text-gold md:text-5xl">{p.title}</h3>
                <p className="mx-auto mt-3 max-w-[16rem] text-sm font-light leading-relaxed text-bone/70 md:text-base">{p.text}</p>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
