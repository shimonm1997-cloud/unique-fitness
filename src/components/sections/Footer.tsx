import Link from "next/link";
import { fullAddress, mapsUrl, site, wazeUrl, whatsappLink } from "@/content/site";
import { Logo } from "../ui/Logo";

export function Footer() {
  const c = site.contact;
  const wa = whatsappLink("היי, הגעתי מהאתר של יוניק ואשמח לפרטים");
  const links = [
    wa && { href: wa, label: "WhatsApp" },
    c.phone && { href: `tel:${c.phone.replace(/[^\d+]/g, "")}`, label: c.phone },
    c.email && { href: `mailto:${c.email}`, label: c.email },
    c.instagram && { href: c.instagram, label: "Instagram" },
    c.facebook && { href: c.facebook, label: "Facebook" },
    c.googleReviews && { href: c.googleReviews, label: "ביקורות ב-Google" },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <footer className="border-t border-white/8 bg-ink pb-28 pt-20 md:pb-12">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 md:grid-cols-3 md:px-10">
        <div>
          <Logo />
          <p className="mt-6 max-w-xs font-light text-bone/60">אימוני כוח בליווי אישי. מתחם לגברים ומתחם לנשים, בהפרדה מלאה.</p>
        </div>
        <div>
          <h2 className="text-sm text-gold">איך מגיעים</h2>
          <p className="mt-4 text-lg font-light text-bone/85">{fullAddress}</p>
          <div className="mt-4 flex gap-6 text-sm">
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="border-b border-white/25 pb-0.5 text-bone/80 hover:border-gold hover:text-bone">Google Maps</a>
            <a href={wazeUrl} target="_blank" rel="noopener noreferrer" className="border-b border-white/25 pb-0.5 text-bone/80 hover:border-gold hover:text-bone">Waze</a>
          </div>
        </div>
        <div>
          <h2 className="text-sm text-gold">דברו איתנו</h2>
          <ul className="mt-4 space-y-2.5">
            {links.map((l) => (
              <li key={l.href}><a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="font-light text-bone/80 hover:text-bone" dir="auto">{l.label}</a></li>
            ))}
          </ul>
        </div>
      </div>
      <p aria-hidden="true" className="display outline-faint mx-auto mt-20 select-none overflow-hidden text-center text-[26vw] leading-[.8] md:text-[19rem]" dir="ltr">UNIQUE</p>
      <div className="mx-auto mt-10 flex max-w-[1400px] flex-wrap gap-x-8 gap-y-2 border-t border-white/8 px-5 pt-6 text-xs text-bone/45 md:px-10">
        <span>© {new Date().getFullYear()} Unique Fitness</span>
        <Link href="/terms" className="hover:text-bone">תקנון ותנאי ביטול</Link>
        <Link href="/privacy" className="hover:text-bone">מדיניות פרטיות</Link>
        <Link href="/accessibility" className="hover:text-bone">הצהרת נגישות</Link>
      </div>
    </footer>
  );
}
