"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "../ui/Logo";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

const nav = [
  { href: "#method", label: "השיטה" },
  { href: "#why", label: "למה יוניק" },
  { href: "#proof", label: "מתאמנים" },
  { href: "#plans", label: "מסלולים" },
  { href: "#faq", label: "שאלות" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "bg-ink/80 backdrop-blur-xl border-b border-white/5" : "bg-transparent"}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:h-20">
        <Link href="/" aria-label="Unique Fitness – דף הבית"><Logo /></Link>
        <nav className="hidden items-center gap-8 md:flex" aria-label="ניווט ראשי">
          {nav.map((n) => <a key={n.href} href={n.href} className="text-sm text-bone/80 transition hover:text-gold-hi">{n.label}</a>)}
        </nav>
        <div className="flex items-center gap-3">
          <span className="hidden md:block"><Button href="#plans" cta="header_join" className="h-10! px-5! text-sm!">הצטרפות</Button></span>
          <button className="md:hidden p-2" aria-label={open ? "סגירת תפריט" : "פתיחת תפריט"} aria-expanded={open} onClick={() => setOpen(!open)}>
            <Icon name={open ? "close" : "menu"} className="size-6" />
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-white/5 bg-ink/95 px-5 pb-6 pt-2 backdrop-blur-xl md:hidden" aria-label="ניווט נייד">
          {nav.map((n) => <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="block border-b border-white/5 py-4 text-lg">{n.label}</a>)}
        </nav>
      )}
    </header>
  );
}
