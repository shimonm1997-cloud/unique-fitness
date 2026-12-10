/**
 * מדיה אותנטית מהמקום (יום הצילום 20.10.2026).
 * להעלות קבצים ל-public/media/ ולמלא כאן את הנתיבים. null = עוד לא סופק → מוצג רקע מותגי מופשט.
 * וידאו: MP4 (H.264), עד ~8MB לרקע ה-Hero, + poster בפורמט webp/jpg.
 */
export type MediaItem = { src: string; poster?: string; alt: string; kind: "image" | "video" } | null;

export const media: Record<string, MediaItem> = {
  heroMen: null,
  heroWomen: null,
  method: null,
  aboutShimon: null,
  aboutGalit: null,
  spaceMen: null,
  spaceWomen: null,
};
