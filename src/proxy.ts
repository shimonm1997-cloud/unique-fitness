import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, adminConfigured, isAdminSession } from "@/lib/admin-auth";

/** שער לאזור הניהול: בלי session תקין – מעבר לעמוד הכניסה. בלי סיסמה בסביבה – האזור חסום לגמרי. */
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (!adminConfigured()) return new NextResponse("Admin disabled", { status: 403 });
  if (pathname === "/admin/login" || isAdminSession(req.cookies.get(ADMIN_COOKIE)?.value)) return NextResponse.next();
  const url = new URL("/admin/login", req.url);
  if (pathname !== "/admin") url.searchParams.set("next", pathname + search);
  return NextResponse.redirect(url, 303);
}

export const config = { matcher: ["/admin/:path*"] };
