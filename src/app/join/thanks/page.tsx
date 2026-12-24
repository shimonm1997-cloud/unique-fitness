import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { ThanksTracker } from "./ThanksTracker";

export const metadata: Metadata = { title: "תודה", robots: { index: false, follow: false } };

/**
 * עמוד החזרה מהתשלום (כתובת החזרה שתוגדר בקישורי Arbox, אם Arbox מאפשר).
 * חזרה לכאן אינה הוכחה לתשלום, ולכן העמוד לא מכריז "שולם" ולא שולח אירוע purchase.
 */
export default function Thanks() {
  return (
    <div className="relative isolate grid min-h-svh place-items-center overflow-hidden px-5 py-20">
      <div aria-hidden="true" className="phoenix-mark pointer-events-none absolute left-1/2 top-1/2 -z-10 aspect-square w-[40rem] max-w-[120vw] -translate-x-1/2 -translate-y-1/2 opacity-[.05]" />
      <main id="main" className="max-w-xl text-center">
        <Link href="/" aria-label="Unique Fitness – דף הבית" className="inline-block"><Logo /></Link>
        <h1 className="display mt-12 text-[4rem] md:text-[6rem]">תודה. <span className="text-gold">ברוכים הבאים.</span></h1>
        <p className="mt-6 text-lg font-light leading-relaxed text-bone/80">
          אם השלמת את התשלום, האישור יישלח אליך ממערכת המנויים של יוניק. לכל שאלה לפני האימון הראשון – אנחנו כאן.
        </p>
        <ThanksTracker />
        <Link href="/" className="mt-10 inline-block border-b border-bone/30 pb-0.5 text-sm text-bone/70 hover:border-gold hover:text-bone">לדף הבית</Link>
      </main>
    </div>
  );
}
