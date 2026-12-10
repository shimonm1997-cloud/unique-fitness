import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./ui/Logo";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-svh bg-ink">
      <header className="border-b border-white/5"><div className="mx-auto flex h-16 max-w-3xl items-center px-5"><Link href="/"><Logo /></Link></div></header>
      <main id="main" className="mx-auto max-w-3xl px-5 py-12 leading-8 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_li]:list-disc [&_ul]:ps-5">
        <h1 className="text-3xl font-black">{title}</h1>
        {children}
      </main>
    </div>
  );
}

export function Draft() {
  return <p className="mt-6 rounded-xl border border-dashed border-gold/50 p-4 text-sm text-gold-hi">טיוטה – העמוד ממתין לנוסח סופי שיאושר על ידי העסק ועורך דין. אין לעלות לאוויר עם נוסח זה.</p>;
}
