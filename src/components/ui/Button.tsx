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

const base = "group inline-flex items-center justify-center gap-3 font-semibold transition-colors duration-300";
const variants = {
  gold: "bg-gold text-ink hover:bg-gold-hi",
  ghost: "border border-white/25 text-bone hover:border-gold hover:text-gold-hi",
};
const sizes = { md: "h-12 px-6 text-[15px]", lg: "h-14 px-8 text-base" };

export function Button({ href, children, variant = "gold", size = "md", cta, className = "", external, arrow = true }: Props) {
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`;
  const onClick = () => cta && track("cta_click", { cta, href });
  const inner = (
    <>
      <span>{children}</span>
      {arrow && <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-x-1">←</span>}
    </>
  );
  if (external || href.startsWith("http") || href.startsWith("tel:") || href.startsWith("mailto:")) {
    return <a href={href} className={cls} onClick={onClick} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{inner}</a>;
  }
  return <Link href={href} className={cls} onClick={onClick}>{inner}</Link>;
}
