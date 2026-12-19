import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";

/** Basic Auth לאזור הניהול. בלי ADMIN_PASSWORD — האזור חסום לגמרי. */
export function proxy(req: NextRequest) {
  if (!process.env.ADMIN_PASSWORD) return new NextResponse("Admin disabled", { status: 403 });
  if (isAdminAuthorized(req.headers.get("authorization"))) return NextResponse.next();
  return new NextResponse("Authentication required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="UNIQUE admin"' } });
}

export const config = { matcher: ["/admin/:path*"] };
