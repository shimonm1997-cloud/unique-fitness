/**
 * פרטי העסק וערוצי תקשורת.
 * ערך null = עוד לא סופק על ידי העסק. רכיב שתלוי בערך כזה לא מוצג באתר
 * (לא מציגים כפתור/קישור שאינו עובד).
 */
export const site = {
  brand: "UNIQUE FITNESS",
  brandHe: "יוניק",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  slogans: ["Discipline creates results", "Stronger than yesterday"],

  address: {
    street: "לאה גוטליב 3",
    city: "כפר יונה",
    area: "אזור התעשייה",
  },

  contact: {
    /** מספר וואטסאפ בפורמט בינלאומי ללא +, למשל 9725XXXXXXXX */
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "972507433550",
    /** טלפון לחיוג, למשל 05X-XXXXXXX */
    phone: process.env.NEXT_PUBLIC_PHONE || "050-7433550",
    email: process.env.NEXT_PUBLIC_EMAIL || "uniquefitness26@gmail.com",
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://www.instagram.com/unique_fitness_il/",
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "https://www.facebook.com/share/1JsiAFDB7V/",
    googleReviews: process.env.NEXT_PUBLIC_GOOGLE_REVIEWS_URL || null,
  },
} as const;

export const fullAddress = `${site.address.street}, ${site.address.area}, ${site.address.city}`;

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${site.address.street} ${site.address.city}`,
)}`;

export const wazeUrl = `https://waze.com/ul?q=${encodeURIComponent(
  `${site.address.street} ${site.address.city}`,
)}&navigate=yes`;

export function whatsappLink(text?: string): string | null {
  if (!site.contact.whatsapp) return null;
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${site.contact.whatsapp}${q}`;
}
