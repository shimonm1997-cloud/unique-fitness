import { advantages, myths } from "@/content/copy";
import { SectionHead } from "../ui/SectionHead";
import { Reveal } from "../ui/Reveal";
import { Icon } from "../ui/Icon";

const icons = ["split", "shield", "phoneApp", "users", "bolt", "star"];

export function Why() {
  return (
    <section id="why" className="py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHead eyebrow="למה דווקא יוניק" title={<>חדר כושר <span className="text-gold-grad">שיושב על ליווי</span>.</>} sub="לא עוד מקום להתאמן בו. מערכת שלמה שמחזיקה אותך בדרך לתוצאה." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {advantages.map((a, i) => (
            <Reveal key={a.title} delay={(i % 3) * 80} className="rounded-3xl border border-white/8 bg-coal p-7 transition hover:-translate-y-1 hover:border-gold/40">
              <Icon name={icons[i]} className="size-7 text-gold" />
              <h3 className="mt-4 text-xl font-bold">{a.title}</h3>
              <p className="mt-2 text-mute">{a.text}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-24">
          <SectionHead eyebrow="מה שלא סיפרו לך" title="4 מיתוסים שעוצרים אותך" />
          <div className="grid gap-4 md:grid-cols-2">
            {myths.map((m, i) => (
              <Reveal key={m.title} delay={(i % 2) * 80} className="rounded-3xl border border-white/8 p-7">
                <h3 className="text-lg font-bold text-bone/60 line-through decoration-gold/70 decoration-2">{m.title}</h3>
                <p className="mt-3 text-bone/90">{m.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
