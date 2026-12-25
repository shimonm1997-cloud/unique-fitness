import "server-only";
import { site } from "@/content/site";

/**
 * כתובת הבסיס לקישורים שיוצאים מהמערכת (קישור אישי למאמן/ת, קישור במייל).
 * לא נלקחת מכותרות הבקשה, כדי שאי אפשר יהיה לזייף את הקישור שבמייל.
 */
export function appUrl(): string {
  const env = process.env;
  const url =
    env.APP_URL ||
    (env.VERCEL_ENV === "preview" && env.VERCEL_BRANCH_URL && `https://${env.VERCEL_BRANCH_URL}`) ||
    (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    site.url;
  return url.replace(/\/+$/, "");
}
