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
};

const base = "inline-flex items-center justify-center gap-2 rounded-full font-bold tracking-tight transition duration-300 will-change-transform active:scale-[.98]";
const variants = {
  gold: "bg-gold-grad text-ink shadow-[0_10px_40px_-10px_rgba(201,165,92,.6)] hover:shadow-[0_14px_50px_-8px_rgba(230,203,139,.75)] hover:-translate-y-0.5",
  ghost: "border border-white/20 text-bone hover:border-gold hover:text-gold-hi bg-white/[.03] backdrop-blur",
};
const sizes = { md: "h-12 px-6 text-base", lg: "h-14 px-8 text-lg" };

export function Button({ href, children, variant = "gold", size = "md", cta, className = "", external }: Props) {
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`;
  const onClick = () => cta && track("cta_click", { cta, href });
  if (external || href.startsWith("http") || href.startsWith("tel:") || href.startsWith("mailto:")) {
    return <a href={href} className={cls} onClick={onClick} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{children}</a>;
  }
  return <Link href={href} className={cls} onClick={onClick}>{children}</Link>;
}
