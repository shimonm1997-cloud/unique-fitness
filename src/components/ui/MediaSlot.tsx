import Image from "next/image";
import type { MediaItem } from "@/content/media";

/** מציג מדיה אמיתית אם סופקה; אחרת משטח כהה עם סמל המותג (בלי תוכן מזויף). */
export function MediaSlot({ item, className = "", priority = false, label, sizes = "(max-width:768px) 100vw, 50vw" }: { item: MediaItem; className?: string; priority?: boolean; label: string; sizes?: string }) {
  if (item?.kind === "video") {
    return (
      <video className={`h-full w-full object-cover ${className}`} src={item.src} poster={item.poster} autoPlay muted loop playsInline preload="metadata" aria-label={item.alt} />
    );
  }
  if (item?.kind === "image") {
    return <Image src={item.src} alt={item.alt} fill priority={priority} sizes={sizes} quality={82} className={`object-cover ${className}`} style={{ objectPosition: item.position }} />;
  }
  return (
    <div className={`relative grid h-full w-full place-items-center overflow-hidden bg-coal ${className}`} role="img" aria-label={label}>
      <Image src="/brand/mark.png" alt="" width={360} height={360} className="w-1/3 max-w-60 opacity-[.12]" />
      {process.env.NODE_ENV !== "production" && (
        <span className="absolute bottom-3 left-3 bg-black/60 px-2 py-1 text-[11px] text-gold-hi">TODO מדיה: {label}</span>
      )}
    </div>
  );
}
