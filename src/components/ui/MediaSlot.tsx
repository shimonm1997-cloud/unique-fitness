import Image from "next/image";
import type { MediaItem } from "@/content/media";

/** מציג מדיה אמיתית אם סופקה; אחרת רקע מותגי מופשט (בלי טקסט מזויף). */
export function MediaSlot({ item, className = "", priority = false, label }: { item: MediaItem; className?: string; priority?: boolean; label: string }) {
  if (item?.kind === "video") {
    return (
      <video className={`h-full w-full object-cover ${className}`} src={item.src} poster={item.poster} autoPlay muted loop playsInline preload="metadata" aria-label={item.alt} />
    );
  }
  if (item?.kind === "image") {
    return <Image src={item.src} alt={item.alt} fill priority={priority} sizes="(max-width:768px) 100vw, 60vw" quality={80} className={`object-cover ${className}`} style={{ objectPosition: item.position }} />;
  }
  return (
    <div className={`relative h-full w-full overflow-hidden bg-coal ${className}`} role="img" aria-label={label}>
      <div className="absolute -inset-1/4 bg-[radial-gradient(circle_at_30%_30%,rgba(194,133,44,.35),transparent_55%),radial-gradient(circle_at_75%_80%,rgba(138,92,28,.3),transparent_50%)]" />
      <div className="absolute inset-0 bg-[repeating-linear-gradient(115deg,transparent_0_22px,rgba(255,255,255,.025)_22px_23px)]" />
      {process.env.NODE_ENV !== "production" && (
        <span className="absolute bottom-3 left-3 rounded bg-black/60 px-2 py-1 text-[11px] text-gold-hi">TODO מדיה: {label}</span>
      )}
    </div>
  );
}
