"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { track } from "@/lib/analytics";

type Props = {
  href: string;
  children: ReactNode;
  variant?: "gold" | "ghost";
  size?: "md" | "lg";
  /** שם ה-CTA למדידה (cta_click). */
  cta?: string;
  className?: string;
  external?: boolean;
  arrow?: boolean;
};

/** חץ ארוך (RTL: מצביע שמאלה, קדימה). */
export function LongArrow({ className = "w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 12" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M31 6H2M7 1L2 6l5 5" />
    </svg>
  );
}

const base = "group inline-flex items-center justify-center gap-5 font-display font-bold tracking-wide transition-colors duration-300";
const variants = {
  gold: "bg-gold text-ink hover:bg-gold-hi",
  ghost: "border border-white/25 text-bone hover:border-gold hover:text-gold-hi",
};
const sizes = { md: "h-12 px-6 text-[1.35rem]", lg: "h-15 px-8 text-[1.6rem]" };

export function Button({ href, children, variant = "gold", size = "md", cta, className = "", external, arrow = true }: Props) {
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`;
  const onClick = () => cta && track("cta_click", { cta, href });
  const inner = (
    <>
      <span className="leading-none">{children}</span>
      {arrow && <LongArrow className="w-7 shrink-0 transition-transform duration-300 group-hover:-translate-x-1.5" />}
    </>
  );
  if (external || href.startsWith("http") || href.startsWith("tel:") || href.startsWith("mailto:")) {
    return <a href={href} className={cls} onClick={onClick} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{inner}</a>;
  }
  return <Link href={href} className={cls} onClick={onClick}>{inner}</Link>;
}
