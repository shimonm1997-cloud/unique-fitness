import Image from "next/image";
import type { MediaItem } from "@/catalog/types";

/** מציג מדיה אמיתית אם הוגדרה; אחרת משטח כהה עם סמל הפניקס (בלי תוכן מזויף). */
export function MediaSlot({ item, className = "", priority = false, label, sizes = "(max-width:768px) 100vw, 50vw" }: { item: MediaItem; className?: string; priority?: boolean; label: string; sizes?: string }) {
  if (item?.kind === "video") {
    return (
      <video className={`h-full w-full object-cover ${className}`} src={item.src} poster={item.poster || undefined} autoPlay muted loop playsInline preload="metadata" aria-label={item.alt} style={{ objectPosition: item.position }} />
    );
  }
  if (item?.kind === "image") {
    return (
      <Image src={item.src} alt={item.alt} fill priority={priority} sizes={sizes} quality={82} unoptimized={item.src.startsWith("https://")}
        className={`object-cover ${className}`} style={{ objectPosition: item.position }} />
    );
  }
  return (
    <div className={`relative grid h-full w-full place-items-center overflow-hidden bg-coal ${className}`} role="img" aria-label={label}>
      <div className="phoenix-mark aspect-square w-1/3 max-w-64 opacity-[.14]" aria-hidden="true" />
      {process.env.NODE_ENV !== "production" && (
        <span className="absolute bottom-3 left-3 bg-black/60 px-2 py-1 text-[11px] text-gold-hi">חסרה מדיה: {label}</span>
      )}
    </div>
  );
}
