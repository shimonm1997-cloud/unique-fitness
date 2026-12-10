/**
 * מדיה אותנטית מהמקום (יום הצילום 20.10.2026).
 * להעלות קבצים ל-public/media/ ולמלא כאן את הנתיבים. null = עוד לא סופק → מוצג רקע מותגי מופשט.
 * וידאו: MP4 (H.264), עד ~8MB לרקע ה-Hero, + poster בפורמט webp/jpg.
 */
export type MediaItem = { src: string; poster?: string; alt: string; kind: "image" | "video"; /** object-position, למשל "50% 20%" */ position?: string } | null;

export const media: Record<string, MediaItem> = {
  // צילומי תדמית מהמתחם (תיקיית "מיתוג אפליקציה יוניק" בדרייב)
  heroMen: { kind: "image", src: "/media/studio-35.webp", alt: "שמעון מיארה במתחם יוניק מחזיק צלחות משקל", position: "50% 25%" },
  heroWomen: null, // TODO: צילום ממתחם הנשים
  method: { kind: "image", src: "/media/studio-39.webp", alt: "שמעון מיארה באימון כוח עם משקולות יד", position: "50% 30%" },
  aboutShimon: { kind: "image", src: "/media/studio-48.webp", alt: "שמעון מיארה, מאמן ומייסד יוניק, באימון כבלים", position: "50% 24%" },
  aboutGalit: null, // TODO: צילום של גלית
  spaceMen: null,
  spaceWomen: null,
};

/** גלריית המתחם (אזור "המקום"). */
export const gallery: { src: string; alt: string; position?: string }[] = [
  { src: "/media/studio-53.webp", alt: "סקוואט עם מוט במתקן כוח", position: "50% 40%" },
  { src: "/media/studio-38.webp", alt: "דדליפט רומני עם מוט", position: "55% 50%" },
  { src: "/media/studio-48.webp", alt: "תרגיל כבל במתחם", position: "45% 35%" },
  { src: "/media/studio-44.webp", alt: "לחיצת חזה בשיפוע עם משקולות יד, אור יום", position: "50% 45%" },
];
