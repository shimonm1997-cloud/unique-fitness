import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

export function SectionHead({ eyebrow, title, sub, center = true }: { eyebrow?: string; title: ReactNode; sub?: ReactNode; center?: boolean }) {
  return (
    <Reveal className={`mb-10 md:mb-14 max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && <p className="mb-3 text-sm font-semibold tracking-[.2em] text-gold">{eyebrow}</p>}
      <h2 className="text-3xl font-black leading-tight md:text-5xl text-balance">{title}</h2>
      {sub && <p className="mt-4 text-lg text-mute text-pretty">{sub}</p>}
    </Reveal>
  );
}
