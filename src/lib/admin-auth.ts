import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * כניסת מנהל: שם משתמש + סיסמה מהסביבה, ואחריהן עוגיית session חתומה (HMAC).
 * משותף ל-proxy, לעמודים ולפעולות שרת. מפתח החתימה נגזר מהסיסמה, לכן החלפת סיסמה מנתקת את כל החיבורים.
 */

export const ADMIN_COOKIE = "uf_admin";
export const ADMIN_SESSION_SECONDS = 7 * 24 * 60 * 60;

const credential = () => process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD || "";

export const adminConfigured = () => credential() !== "";

const sha256 = (s: string) => createHash("sha256").update(s).digest();
const safeEqual = (a: string, b: string) => timingSafeEqual(sha256(a), sha256(b));

export function checkAdminCredentials(user: string, pass: string): boolean {
  if (!adminConfigured()) return false;
  const userOk = safeEqual(user, process.env.ADMIN_USER || "admin");
  const hash = process.env.ADMIN_PASSWORD_HASH;
  let passOk: boolean;
  if (hash) {
    const [scheme, salt, expected] = hash.split(":");
    passOk = scheme === "scrypt" && Boolean(salt && expected) && safeEqual(scryptSync(pass, salt, 32).toString("hex"), expected);
  } else {
    passOk = safeEqual(pass, process.env.ADMIN_PASSWORD!);
  }
  return userOk && passOk;
}

function sign(payload: string) {
  const key = sha256(["uf-admin-session", process.env.ADMIN_USER || "admin", credential(), process.env.DATABASE_URL || process.env.POSTGRES_URL || ""].join("\n"));
  return createHmac("sha256", key).update(payload).digest("base64url");
}

export function createAdminSession(now = Date.now()): string {
  const exp = String(Math.floor(now / 1000) + ADMIN_SESSION_SECONDS);
  return `${exp}.${sign(exp)}`;
}

export function isAdminSession(cookie: string | undefined): boolean {
  if (!cookie || !adminConfigured()) return false;
  const [exp, mac, ...rest] = cookie.split(".");
  if (!exp || !mac || rest.length || !/^\d+$/.test(exp)) return false;
  return safeEqual(mac, sign(exp)) && Number(exp) * 1000 > Date.now();
}

/** יעד אחרי כניסה: רק נתיב פנימי באזור הניהול. */
export function safeAdminPath(next: unknown): string {
  return typeof next === "string" && /^\/admin(\/[\w-]+)*(\?[\w=&-]*)?$/.test(next) && !next.startsWith("/admin/login") ? next : "/admin/coaches";
}
