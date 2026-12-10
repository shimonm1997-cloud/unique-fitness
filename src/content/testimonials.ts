/**
 * המלצות אמיתיות בלבד, באישור המתאמן/ת לפרסום. אין להמציא או לנסח מחדש תוכן של המלצה.
 * המערך ריק עד שיסופקו המלצות — האזור באתר מציג רק מה שקיים.
 */
export type Testimonial = {
  name: string;
  /** פרט מזהה מאושר, למשל "מתאמן כבר 7 שנים" */
  meta?: string;
  audience: "men" | "women";
  quote: string;
  /** תמונה/וידאו בתיקיית public/media/testimonials */
  image?: string;
  video?: string;
  poster?: string;
  /** סיפור הצלחה: לפני/אחרי במילים של המתאמן */
  story?: string;
};

export const testimonials: Testimonial[] = [];
