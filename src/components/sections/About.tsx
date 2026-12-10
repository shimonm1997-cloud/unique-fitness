import { media } from "@/content/media";
import { SectionHead } from "../ui/SectionHead";
import { Reveal } from "../ui/Reveal";
import { MediaSlot } from "../ui/MediaSlot";

/**
 * TODO(content): הסיפור האישי של שמעון וגלית טרם סופק. הטקסטים כאן מבוססים על הבריף בלבד.
 */
export function About() {
  return (
    <section id="about" className="border-y border-white/5 bg-coal py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHead eyebrow="מי אנחנו" title="שמעון וגלית מיארה" />
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal className="overflow-hidden rounded-3xl border border-white/8 bg-ink">
            <div className="relative aspect-[4/3]"><MediaSlot item={media.aboutShimon} label="שמעון" /></div>
            <div className="p-7">
              <h3 className="text-2xl font-bold">שמעון</h3>
              <p className="mt-1 text-sm text-gold">אחראי על התוכניות והאימון</p>
              <p className="mt-3 text-mute">מגיע מעולם הליווי האונליין, עם מתאמנים שנמצאים איתו כבר 7 שנים – חלקם בני 60–70. פיתח את האפליקציה של יוניק, שמעדכנת אוטומטית משקלי עבודה והתקדמות. לוקח כל מתאמן מהסקוואט הראשון ועד התוצאות.</p>
            </div>
          </Reveal>
          <Reveal delay={100} className="overflow-hidden rounded-3xl border border-white/8 bg-ink">
            <div className="relative aspect-[4/3]"><MediaSlot item={media.aboutGalit} label="גלית" /></div>
            <div className="p-7">
              <h3 className="text-2xl font-bold">גלית</h3>
              <p className="mt-1 text-sm text-gold">אחראית על השירות וההצטרפות</p>
              <p className="mt-3 text-mute">הכתובת שלכם לכל שאלה – מההצטרפות ועד שהאימונים הופכים לשגרה.</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
