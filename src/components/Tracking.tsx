"use client";
import Script from "next/script";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { captureUtm } from "@/lib/analytics";

const GTM = process.env.NEXT_PUBLIC_GTM_ID; // GTM-XXXXXXX
const GA4 = process.env.NEXT_PUBLIC_GA4_ID; // G-XXXXXXX
const ADS = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID; // AW-XXXXXXXXX
const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const KEY = "uf_consent";

/**
 * טוען GTM / GA4 / Google Ads / Meta Pixel רק אם הוגדרו מזהים בסביבה.
 * Google Consent Mode v2: ברירת מחדל "denied" עד שהגולש מאשר. Pixel נטען רק אחרי אישור.
 * עם GTM: מומלץ להגדיר את GA4 ואת Ads בתוך GTM ולהשאיר את NEXT_PUBLIC_GA4_ID ריק, כדי לא לספור פעמיים.
 */
export function Tracking() {
  // השאלון האישי (טוקן בכתובת) ואזור הניהול: בלי שום כלי מדידה או צד שלישי.
  const path = usePathname();
  return /^\/(q|admin)(\/|$)/.test(path) ? null : <TrackingScripts />;
}

function TrackingScripts() {
  const [consent, setConsent] = useState<"granted" | "denied" | null>(null);
  const anyTracking = Boolean(GTM || GA4 || ADS || PIXEL);

  useEffect(() => {
    captureUtm();
    const saved = localStorage.getItem(KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate stored consent
    if (saved === "granted" || saved === "denied") setConsent(saved);
  }, []);

  useEffect(() => {
    if (consent === "granted") {
      window.gtag?.("consent", "update", { ad_storage: "granted", analytics_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" });
    }
  }, [consent]);

  const decide = (v: "granted" | "denied") => { localStorage.setItem(KEY, v); setConsent(v); };
  const gtagId = GA4 || ADS;

  return (
    <>
      {(GTM || gtagId) && (
        <Script id="consent-default" strategy="afterInteractive">{`
          window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
          gtag('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});
          if(localStorage.getItem('${KEY}')==='granted'){gtag('consent','update',{ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});}
          gtag('js',new Date());
          ${GA4 ? `gtag('config','${GA4}');` : ""}
          ${ADS ? `gtag('config','${ADS}',{allow_enhanced_conversions:true});` : ""}
        `}</Script>
      )}
      {GTM && (
        <Script id="gtm" strategy="afterInteractive">{`
          (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
          var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;
          j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM}');
        `}</Script>
      )}
      {gtagId && <Script src={`https://www.googletagmanager.com/gtag/js?id=${gtagId}`} strategy="afterInteractive" />}
      {PIXEL && consent === "granted" && (
        <Script id="meta-pixel" strategy="afterInteractive">{`
          !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
          fbq('init','${PIXEL}');fbq('track','PageView');
        `}</Script>
      )}
      {anyTracking && consent === null && (
        <div role="dialog" aria-label="הסכמה לעוגיות" className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl border border-bone/10 bg-graphite/95 p-5 shadow-2xl backdrop-blur-xl">
          <p className="text-sm text-bone/85">אנחנו משתמשים בעוגיות למדידה, לשיפור החוויה ולפרסום. <Link href="/privacy" className="text-gold underline">מדיניות פרטיות</Link></p>
          <div className="mt-4 flex gap-3">
            <button onClick={() => decide("granted")} className="h-11 flex-1 bg-gold text-sm font-bold text-ink">מאשר/ת</button>
            <button onClick={() => decide("denied")} className="h-11 flex-1 border border-bone/25 text-sm">רק הכרחיות</button>
          </div>
        </div>
      )}
    </>
  );
}
