"use client";
import { useEffect, useRef } from "react";
import { AUDIENCES } from "@/catalog/schema";
import { track } from "@/lib/analytics";
import { useAudience } from "../AudienceProvider";
import { useContent } from "../ContentProvider";
import { SectionHead } from "../ui/SectionHead";
import { MediaSlot } from "../ui/MediaSlot";
import { Icon } from "../ui/Icon";

/** שני המתחמים, בהפרדה מלאה. בחירה כאן מעדכנת את כל האתר (תוכן, תמונות ומסלולים). */
export function Compounds() {
  const { audience, setAudience } = useAudience();
  const { content } = useContent();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { track("view_compound"); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} id="compounds" className="py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <SectionHead index="03" eyebrow="המתחמים" title={<>שני מתחמים. <span className="text-gold">הפרדה מלאה.</span></>} sub="בחרו את המתחם שלכם – והאתר יציג את התוכן, האימונים והמסלולים שמתאימים לו." />
        <div role="radiogroup" aria-label="בחירת מתחם" className="grid gap-5 md:grid-cols-2">
          {AUDIENCES.map((a) => {
            const c = content.copy[a].compound;
            const on = audience === a;
            return (
              <button key={a} role="radio" aria-checked={on} onClick={() => setAudience(a, "compounds")}
                className={`group relative isolate flex min-h-[30rem] flex-col justify-end overflow-hidden border text-start transition-colors md:min-h-[36rem] ${on ? "border-gold" : "border-bone/10 hover:border-bone/30"}`}>
                <div className="absolute inset-0 -z-10 transition duration-[1.2s] group-hover:scale-[1.03]">
                  <MediaSlot item={content.media.compound[a]} label={c.title} sizes="(max-width:768px) 100vw, 50vw" />
                </div>
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/80 to-ink/10" />
                <div className="p-7 md:p-10">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="display text-5xl md:text-6xl">{c.title}</h3>
                    <span className={`grid size-10 shrink-0 place-items-center border transition ${on ? "border-gold bg-gold text-ink" : "border-bone/30 text-transparent"}`} aria-hidden="true">
                      <Icon name="check" className="size-5" />
                    </span>
                  </div>
                  <p className="mt-4 max-w-lg font-light leading-relaxed text-bone/80">{c.text}</p>
                  {c.points.length > 0 && (
                    <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                      {c.points.map((p) => (
                        <li key={p} className="flex items-start gap-3 text-sm text-bone/80"><span className="mt-[.65em] h-px w-3 shrink-0 bg-gold" aria-hidden="true" />{p}</li>
                      ))}
                    </ul>
                  )}
                  <p className={`mt-8 font-display text-2xl font-bold ${on ? "text-gold" : "text-bone/70 group-hover:text-bone"}`}>{on ? "המתחם שנבחר" : "בחירת המתחם"}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
