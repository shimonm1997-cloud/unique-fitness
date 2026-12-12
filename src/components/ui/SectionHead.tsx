import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

/** כותרת אזור בסגנון עריכתי: מספור + קו זהב, כותרת דחוסה גדולה, תת-כותרת קלה. */
export function SectionHead({ index, eyebrow, title, sub, center = false, className = "" }: { index?: string; eyebrow?: string; title: ReactNode; sub?: ReactNode; center?: boolean; className?: string }) {
  return (
    <Reveal className={`mb-14 max-w-4xl md:mb-20 ${center ? "mx-auto text-center" : ""} ${className}`}>
      {(eyebrow || index) && (
        <p className={`mb-6 flex items-center gap-4 text-sm text-gold ${center ? "justify-center" : ""}`}>
          {index && <span className="font-num tracking-widest" dir="ltr">{index}</span>}
          <span className="h-px w-10 bg-gold/60" aria-hidden="true" />
          {eyebrow && <span>{eyebrow}</span>}
        </p>
      )}
      <h2 className="display text-[3.4rem] text-balance md:text-[5.5rem]">{title}</h2>
      {sub && <p className={`mt-6 max-w-2xl text-lg font-light leading-relaxed text-bone/70 text-pretty md:text-xl ${center ? "mx-auto" : ""}`}>{sub}</p>}
    </Reveal>
  );
}
