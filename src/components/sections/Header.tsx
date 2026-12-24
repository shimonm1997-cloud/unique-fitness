"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "../ui/Logo";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

const nav = [
  { href: "/#method", label: "השיטה" },
  { href: "/#compounds", label: "המתחמים" },
  { href: "/#gallery", label: "החוויה" },
  { href: "/#about", label: "עלינו" },
  { href: "/#plans", label: "מסלולים" },
  { href: "/#faq", label: "שאלות" },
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
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${scrolled || open ? "border-b border-bone/8 bg-ink/90 backdrop-blur-xl" : "bg-transparent"}`}>
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-5 md:h-20 md:px-10">
        <Link href="/" aria-label="Unique Fitness – דף הבית"><Logo /></Link>
        <nav className="hidden items-center gap-8 lg:gap-10 md:flex" aria-label="ניווט ראשי">
          {nav.map((n) => <Link key={n.href} href={n.href} className="text-[15px] text-bone/75 transition hover:text-bone">{n.label}</Link>)}
        </nav>
        <div className="flex items-center gap-3">
          <span className="hidden md:block"><Button href="/#plans" cta="header_join" arrow={false} className="h-10! px-5! text-sm!">הצטרפות</Button></span>
          <button className="p-2 md:hidden" aria-label={open ? "סגירת תפריט" : "פתיחת תפריט"} aria-expanded={open} onClick={() => setOpen(!open)}>
            <Icon name={open ? "close" : "menu"} className="size-6" />
          </button>
        </div>
      </div>
      {open && (
        <nav className="px-5 pb-8 pt-2 md:hidden" aria-label="ניווט נייד">
          {nav.map((n) => <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="display block border-b border-bone/8 py-4 text-4xl">{n.label}</Link>)}
          <Button href="/#plans" cta="menu_join" className="mt-6 w-full">הצטרפות ל-UNIQUE</Button>
        </nav>
      )}
    </header>
  );
}
