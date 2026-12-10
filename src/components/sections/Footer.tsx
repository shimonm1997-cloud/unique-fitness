import Link from "next/link";
import { fullAddress, mapsUrl, site, wazeUrl, whatsappLink } from "@/content/site";
import { Logo } from "../ui/Logo";
import { Icon } from "../ui/Icon";

export function Footer() {
  const c = site.contact;
  const wa = whatsappLink("היי, הגעתי מהאתר של יוניק ואשמח לפרטים");
  const links = [
    wa && { href: wa, label: "WhatsApp", icon: "phone" },
    c.phone && { href: `tel:${c.phone.replace(/[^\d+]/g, "")}`, label: c.phone, icon: "phone" },
    c.email && { href: `mailto:${c.email}`, label: c.email, icon: "mail" },
    c.instagram && { href: c.instagram, label: "Instagram", icon: "star" },
    c.facebook && { href: c.facebook, label: "Facebook", icon: "users" },
    c.googleReviews && { href: c.googleReviews, label: "ביקורות ב-Google", icon: "star" },
  ].filter(Boolean) as { href: string; label: string; icon: string }[];

  return (
    <footer className="border-t border-white/8 bg-coal pb-28 pt-16 md:pb-12">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-mute">אימוני כוח בליווי אישי. מתחם לגברים ומתחם לנשים, בהפרדה מלאה.</p>
        </div>
        <div>
          <h2 className="font-bold">איך מגיעים</h2>
          <p className="mt-3 flex items-start gap-2 text-sm text-bone/80"><Icon name="pin" className="mt-0.5 size-4 text-gold" />{fullAddress}</p>
          <div className="mt-3 flex gap-4 text-sm">
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">Google Maps</a>
            <a href={wazeUrl} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">Waze</a>
          </div>
        </div>
        <div>
          <h2 className="font-bold">דברו איתנו</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {links.map((l) => (
              <li key={l.href}><a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="inline-flex items-center gap-2 text-bone/80 hover:text-gold-hi"><Icon name={l.icon} className="size-4 text-gold" />{l.label}</a></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-12 flex max-w-7xl flex-wrap gap-x-6 gap-y-2 border-t border-white/5 px-5 pt-6 text-xs text-mute">
        <span>© {new Date().getFullYear()} Unique Fitness</span>
        <Link href="/terms" className="hover:text-bone">תקנון ותנאי ביטול</Link>
        <Link href="/privacy" className="hover:text-bone">מדיניות פרטיות</Link>
        <Link href="/accessibility" className="hover:text-bone">הצהרת נגישות</Link>
      </div>
    </footer>
  );
}
