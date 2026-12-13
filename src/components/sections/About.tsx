import { media } from "@/content/media";
import { Reveal } from "../ui/Reveal";
import { MediaSlot } from "../ui/MediaSlot";

/**
 * TODO(content): הסיפור האישי של שמעון וגלית טרם סופק. הטקסטים כאן מבוססים על הבריף בלבד.
 * צילום של גלית: כשיסופק (media.aboutGalit) אפשר להוסיף אותו לצד הטקסט שלה.
 */
export function About() {
  return (
    <section id="about" className="theme-light bg-coal md:grid md:grid-cols-2">
      <div className="relative min-h-[80svh] md:order-last md:min-h-[100svh]">
        <MediaSlot item={media.aboutShimon} label="שמעון" />
      </div>
      <div className="flex flex-col justify-center px-5 py-28 md:px-10 md:py-32 lg:px-16">
        <Reveal>
          <p className="mb-6 flex items-center gap-4 text-sm text-gold">
            <span className="font-num tracking-widest" dir="ltr">06</span><span className="h-px w-10 bg-gold/60" aria-hidden="true" />מי אנחנו
          </p>
          <h2 className="display text-[3.4rem] md:text-[5.5rem]">שמעון וגלית מיארה</h2>
        </Reveal>
        <Reveal delay={80} className="mt-12 border-t border-bone/10 pt-8">
          <h3 className="text-2xl font-bold">שמעון</h3>
          <p className="mt-1 text-gold">אחראי על התוכניות והאימון</p>
          <p className="mt-4 text-lg font-light leading-relaxed text-bone/75">מגיע מעולם הליווי האונליין, עם מתאמנים שנמצאים איתו כבר 7 שנים – חלקם בני 60–70. פיתח את האפליקציה של יוניק, שמעדכנת אוטומטית משקלי עבודה והתקדמות. לוקח כל מתאמן מהסקוואט הראשון ועד התוצאות.</p>
        </Reveal>
        <Reveal delay={160} className="mt-10 border-t border-bone/10 pt-8">
          <h3 className="text-2xl font-bold">גלית</h3>
          <p className="mt-1 text-gold">אחראית על השירות וההצטרפות</p>
          <p className="mt-4 text-lg font-light leading-relaxed text-bone/75">הכתובת שלכם לכל שאלה – מההצטרפות ועד שהאימונים הופכים לשגרה.</p>
        </Reveal>
      </div>
    </section>
  );
}
