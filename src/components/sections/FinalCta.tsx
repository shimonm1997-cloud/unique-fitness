import { Button } from "../ui/Button";
import { getPlan } from "@/content/plans";
import { buyHref } from "@/lib/pricing";
import { Reveal } from "../ui/Reveal";

export function FinalCta() {
  return (
    <section className="grain relative overflow-hidden py-24 md:py-32">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(194,133,44,.18),transparent_65%)]" />
      <Reveal className="relative mx-auto max-w-3xl px-5 text-center">
        <p className="font-display text-sm tracking-[.4em] text-gold" dir="ltr">STRONGER THAN YESTERDAY</p>
        <h2 className="mt-4 text-4xl font-black leading-tight md:text-6xl text-balance">האימון הראשון שלך <span className="text-gold-grad">כבר מחכה</span>.</h2>
        <p className="mt-5 text-lg text-bone/80">חודש היכרות ב-299 ₪ במקום 400 ₪, או מסלול מלא ב-10% הנחה ברכישה באתר.</p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Button href={buyHref(getPlan("trial-month")!)} size="lg" cta="final_trial">מתחילים חודש היכרות</Button>
          <Button href="#plans" size="lg" variant="ghost" cta="final_plans">לכל המסלולים</Button>
        </div>
      </Reveal>
    </section>
  );
}
