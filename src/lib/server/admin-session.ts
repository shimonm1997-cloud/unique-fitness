import "server-only";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, isAdminSession } from "@/lib/admin-auth";

/** האם הבקשה הנוכחית שייכת למנהל/ת מחובר/ת. נבדק בכל עמוד, פעולה ו-route, בנוסף ל-proxy. */
export async function isAdmin(): Promise<boolean> {
  return isAdminSession((await cookies()).get(ADMIN_COOKIE)?.value);
}
