import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";

/** מעטפת עמודי השאלון: רקע ממותג ולוגו. */
export function Shell({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="glow-top grain relative flex min-h-svh flex-col overflow-x-clip">
      <div className="phoenix-mark pointer-events-none absolute -left-24 top-24 size-[26rem] opacity-[.035] md:left-[4%] md:size-[36rem]" aria-hidden="true" />
      <header className="relative z-10 mx-auto flex w-full max-w-3xl items-center px-5 pt-6 md:pt-9">
        <Logo height={40} />
      </header>
      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col px-5">{children}</div>
    </main>
  );
}
