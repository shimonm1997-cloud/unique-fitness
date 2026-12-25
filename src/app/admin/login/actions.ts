"use server";

import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, ADMIN_SESSION_SECONDS, checkAdminCredentials, createAdminSession, safeAdminPath } from "@/lib/admin-auth";
import { db } from "@/lib/server/db";

const MAX_FAILURES = 8;

/** כניסה עם הגבלת קצב: 8 כישלונות ב-15 דקות מאותה כתובת. */
export async function login(_prev: unknown, form: FormData): Promise<{ error: string; user: string }> {
  const user = String(form.get("user") ?? "").slice(0, 200);
  const pass = String(form.get("pass") ?? "").slice(0, 200);
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const ipHash = createHash("sha256").update(`uf-login:${ip}`).digest("hex").slice(0, 32);
  const sql = db();

  try {
    if (sql) {
      const [r] = await sql<{ n: number }[]>`
        select count(*)::int as n from admin_login_failures where ip_hash = ${ipHash} and at > now() - interval '15 minutes'`;
      if (r.n >= MAX_FAILURES) return { error: "יותר מדי ניסיונות. אפשר לנסות שוב בעוד 15 דקות.", user };
    }
    if (!checkAdminCredentials(user, pass)) {
      if (sql) {
        await sql`insert into admin_login_failures (ip_hash) values (${ipHash})`;
        await sql`delete from admin_login_failures where at < now() - interval '1 day'`;
      }
      return { error: "שם המשתמש או הסיסמה שגויים", user };
    }
    if (sql) await sql`delete from admin_login_failures where ip_hash = ${ipHash}`;
  } catch (e) {
    // תקלה במסד לא נועלת את המנהל/ת בחוץ, אבל הסיסמה תמיד נבדקת.
    console.error("[login] rate limit unavailable", e);
    if (!checkAdminCredentials(user, pass)) return { error: "שם המשתמש או הסיסמה שגויים", user };
  }

  (await cookies()).set(ADMIN_COOKIE, createAdminSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: ADMIN_SESSION_SECONDS,
  });
  redirect(safeAdminPath(form.get("next")));
}

export async function logout() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin/login");
}
