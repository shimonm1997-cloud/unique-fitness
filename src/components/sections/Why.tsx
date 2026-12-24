"use client";
import { useContent } from "../ContentProvider";
import { SectionHead } from "../ui/SectionHead";
import { Reveal } from "../ui/Reveal";

/** הבידול של יוניק + המיתוסים שעוצרים מתאמנים. */
export function Why() {
  const { content } = useContent();
  const d = content.copy.differentiation;
  const myths = content.copy.myths;
  return (
    <section id="why" className="surface py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <SectionHead index="01" eyebrow="למה דווקא יוניק" title={<>{d.title} {d.titleAccent && <span className="text-gold">{d.titleAccent}</span>}</>} sub={d.sub} />
        <div className="grid gap-x-16 md:grid-cols-2 lg:grid-cols-3">
          {d.items.map((a, i) => (
            <Reveal key={a.title} delay={(i % 3) * 70} className="border-t border-bone/10 py-8 md:py-10">
              <span className="font-num text-sm text-gold" dir="ltr">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-4 text-2xl font-bold">{a.title}</h3>
              <p className="mt-3 text-lg font-light leading-relaxed text-bone/65">{a.text}</p>
            </Reveal>
          ))}
        </div>

        {myths.length > 0 && (
          <div className="mt-28 md:mt-40">
            <SectionHead eyebrow="מה שלא סיפרו לך" title={`${myths.length} מיתוסים שעוצרים אותך.`} />
            <div className="grid gap-x-16 md:grid-cols-2">
              {myths.map((m, i) => (
                <Reveal key={m.title} delay={(i % 2) * 80} className="border-t border-bone/10 py-8 md:py-10">
                  <h3 className="text-2xl font-bold text-bone/60 line-through decoration-gold decoration-2 md:text-[1.7rem]">{m.title}</h3>
                  <p className="mt-5 text-lg font-light leading-relaxed text-bone/80">{m.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
