import type { GoogleRating } from "@/lib/google-reviews";
import { Icon } from "../ui/Icon";

export function GoogleRatingBadge({ rating }: { rating: GoogleRating }) {
  return (
    <a href={rating.mapsUri} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-gold-hi">
      <span className="flex text-gold" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <Icon key={i} name="star" filled className="size-4" />)}</span>
      <span><b className="text-bone">{rating.rating.toFixed(1)}</b> ב-Google · {rating.count} ביקורות</span>
    </a>
  );
}
