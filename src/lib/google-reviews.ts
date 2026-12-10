import "server-only";

/**
 * ביקורות Google דרך Places API (New) – הדרך הרשמית והחוקית.
 * דרוש: GOOGLE_PLACES_API_KEY + GOOGLE_PLACE_ID. בלי שניהם — לא מוצג דבר (לא ממציאים דירוג).
 * מגבלת גוגל: עד 5 ביקורות לפי בחירת גוגל; חובה להציג ייחוס (שם המחבר + קישור) ושיוך ל-Google.
 */
export type GoogleReview = {
  author: string;
  authorUri?: string;
  photoUri?: string;
  rating: number;
  text: string;
  when: string;
};
export type GoogleRating = { rating: number; count: number; mapsUri?: string; reviews: GoogleReview[] };

type PlacesResponse = {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: {
    rating?: number;
    relativePublishTimeDescription?: string;
    text?: { text?: string };
    originalText?: { text?: string };
    authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
  }[];
};

export async function getGoogleRating(): Promise<GoogleRating | null> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  const id = process.env.GOOGLE_PLACE_ID;
  if (!key || !id) return null;
  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}?languageCode=he`, {
      headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews" },
      next: { revalidate: 60 * 60 * 12 },
    });
    if (!res.ok) {
      console.error("[google-reviews] HTTP", res.status);
      return null;
    }
    const d = (await res.json()) as PlacesResponse;
    if (typeof d.rating !== "number" || typeof d.userRatingCount !== "number") return null;
    return {
      rating: d.rating,
      count: d.userRatingCount,
      mapsUri: d.googleMapsUri,
      reviews: (d.reviews ?? [])
        .filter((r) => (r.text?.text ?? r.originalText?.text))
        .map((r) => ({
          author: r.authorAttribution?.displayName ?? "",
          authorUri: r.authorAttribution?.uri,
          photoUri: r.authorAttribution?.photoUri,
          rating: r.rating ?? 0,
          text: r.originalText?.text ?? r.text?.text ?? "",
          when: r.relativePublishTimeDescription ?? "",
        })),
    };
  } catch (e) {
    console.error("[google-reviews]", e);
    return null;
  }
}
