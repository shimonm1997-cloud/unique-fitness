"use client";
import { useContent } from "../ContentProvider";
import { Reveal } from "../ui/Reveal";
import { MediaSlot } from "../ui/MediaSlot";

/** האנשים מאחורי יוניק. TODO(content): הסיפור האישי של שמעון וגלית טרם סופק – הטקסטים מבוססים על הבריף. */
export function About() {
  const { content } = useContent();
  const a = content.copy.about;
  return (
    <section id="about" className="md:grid md:grid-cols-2">
      <div className="relative min-h-[80svh] md:order-last md:min-h-[100svh]">
        <MediaSlot item={content.media.about} label="מי אנחנו" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent md:bg-gradient-to-r md:from-ink/40" />
      </div>
      <div className="flex flex-col justify-center px-5 py-28 md:px-10 md:py-32 lg:px-16">
        <Reveal>
          <p className="mb-6 flex items-center gap-4 text-sm text-gold">
            <span className="font-num tracking-widest" dir="ltr">05</span><span className="h-px w-10 bg-gold/60" aria-hidden="true" />מי אנחנו
          </p>
          <h2 className="display text-[3.4rem] md:text-[5.5rem]">{a.title}</h2>
        </Reveal>
        {a.people.map((p, i) => (
          <Reveal key={p.name} delay={80 * (i + 1)} className="mt-10 border-t border-bone/10 pt-8 first-of-type:mt-12">
            <h3 className="text-2xl font-bold">{p.name}</h3>
            {p.role && <p className="mt-1 text-gold">{p.role}</p>}
            <p className="mt-4 text-lg font-light leading-relaxed text-bone/75">{p.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
