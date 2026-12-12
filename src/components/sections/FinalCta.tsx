import Image from "next/image";
import { Button } from "../ui/Button";
import { getPlan } from "@/content/plans";
import { buyHref } from "@/lib/pricing";
import { Reveal } from "../ui/Reveal";

export function FinalCta() {
  return (
    <section className="relative isolate overflow-hidden py-36 md:py-52">
      <Image src="/media/studio-44.webp" alt="" fill sizes="100vw" className="-z-10 object-cover" style={{ objectPosition: "50% 40%" }} />
      <div className="absolute inset-0 -z-10 bg-gradient-to-l from-ink via-ink/80 to-ink/45" />
      <Reveal className="mx-auto max-w-[1400px] px-5 md:px-10">
        <h2 className="display max-w-4xl text-[4rem] md:text-[8rem]">האימון הראשון שלך <span className="block text-gold">כבר מחכה.</span></h2>
        <p className="mt-8 max-w-xl text-lg font-light leading-relaxed text-bone/80 md:text-xl">חודש היכרות ב-299 ₪ במקום 400 ₪, או מסלול מלא ב-10% הנחה ברכישה באתר.</p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button href={buyHref(getPlan("trial-month")!)} size="lg" cta="final_trial">מתחילים חודש היכרות</Button>
          <Button href="#plans" size="lg" variant="ghost" arrow={false} cta="final_plans">לכל המסלולים</Button>
        </div>
      </Reveal>
    </section>
  );
}
