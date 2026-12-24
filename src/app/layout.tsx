import type { Metadata, Viewport } from "next";
import { Heebo, Karantina, Oswald } from "next/font/google";
import "./globals.css";
import { site, fullAddress } from "@/content/site";
import { AudienceProvider } from "@/components/AudienceProvider";
import { ContentProvider } from "@/components/ContentProvider";
import { Tracking } from "@/components/Tracking";
import { getSiteContent } from "@/lib/server/site-content";

const heebo = Heebo({ subsets: ["hebrew", "latin"], variable: "--font-heebo", display: "swap" });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald", display: "swap" });
const karantina = Karantina({ subsets: ["hebrew", "latin"], weight: ["400", "700"], variable: "--font-karantina", display: "swap" });

const title = "UNIQUE FITNESS | אימוני כוח בליווי אישי בכפר יונה";
const description = "אימוני כוח בליווי אישי: תוכנית מותאמת, אפליקציה שמודדת התקדמות וקבוצות קטנות בהדרכה מלאה. מתחמי גברים ונשים בהפרדה מלאה. חודש היכרות ללא התחייבות.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: "%s | UNIQUE FITNESS" },
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "he_IL", siteName: "UNIQUE FITNESS", title, description, url: "/" },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0e0d0b", width: "device-width", initialScale: 1, viewportFit: "cover" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ExerciseGym",
  name: "Unique Fitness",
  url: site.url,
  logo: `${site.url}/brand/logo.png`,
  address: { "@type": "PostalAddress", streetAddress: site.address.street, addressLocality: site.address.city, addressCountry: "IL" },
  description,
  ...(site.contact.phone ? { telephone: site.contact.phone } : {}),
  sameAs: [site.contact.instagram, site.contact.facebook].filter(Boolean),
  hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const content = await getSiteContent();
  return (
    <html lang="he" dir="rtl" className={`${heebo.variable} ${oswald.variable} ${karantina.variable}`}>
      <body className="min-h-svh font-sans">
        <noscript><style>{`.reveal{opacity:1!important;transform:none!important}`}</style></noscript>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:right-3 focus:top-3 focus:z-[100] focus:bg-gold focus:px-4 focus:py-2 focus:text-ink">דילוג לתוכן</a>
        <ContentProvider content={content}>
          <AudienceProvider>{children}</AudienceProvider>
        </ContentProvider>
        <Tracking />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
