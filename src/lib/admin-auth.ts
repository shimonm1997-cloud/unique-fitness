/** בדיקת Basic Auth לאזור הניהול. משותף ל-proxy ולפעולות שרת (שנגישות גם ב-POST ישיר). */
export function isAdminAuthorized(authorization: string | null): boolean {
  const user = process.env.ADMIN_USER || "admin";
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass || !authorization?.startsWith("Basic ")) return false;
  const decoded = atob(authorization.slice(6));
  const i = decoded.indexOf(":");
  return i >= 0 && decoded.slice(0, i) === user && decoded.slice(i + 1) === pass;
}
