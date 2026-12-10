import { NextResponse, type NextRequest } from "next/server";

/** Basic Auth לאזור הניהול. בלי ADMIN_PASSWORD — האזור חסום לגמרי. */
export function proxy(req: NextRequest) {
  const user = process.env.ADMIN_USER || "admin";
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) return new NextResponse("Admin disabled", { status: 403 });
  const h = req.headers.get("authorization");
  if (h?.startsWith("Basic ")) {
    const [u, p] = atob(h.slice(6)).split(":");
    if (u === user && p === pass) return NextResponse.next();
  }
  return new NextResponse("Authentication required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="UNIQUE admin"' } });
}

export const config = { matcher: ["/admin/:path*"] };
