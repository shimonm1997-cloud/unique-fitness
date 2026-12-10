import { NextResponse, type NextRequest } from "next/server";
import { getPlan } from "@/content/plans";
import { db } from "@/lib/server/db";

/**
 * יציאה לפריט בחנות Arbox. רושם את הקליק (מסלול + UTM מה-cookie של הכניסה) ומפנה.
 * כך אפשר לשייך כל יציאה לרכישה למקור, גם כשהתשלום עצמו מתבצע אצל Arbox.
 */
export async function GET(req: NextRequest, ctx: RouteContext<"/go/[plan]">) {
  const { plan: id } = await ctx.params;
  const plan = getPlan(id);
  if (!plan?.checkoutUrl) return NextResponse.redirect(new URL(`/join?plan=${encodeURIComponent(id)}`, req.url));
  const sql = db();
  if (sql) {
    const utm = Object.fromEntries([...req.nextUrl.searchParams].filter(([k]) => k.startsWith("utm_") || k === "fbclid" || k === "gclid").map(([k, v]) => [k, v.slice(0, 200)]));
    await sql`insert into checkout_clicks (plan_id, utm) values (${plan.id}, ${sql.json(utm)})`.catch((e) => console.error("[go]", e));
  }
  return NextResponse.redirect(plan.checkoutUrl, 302);
}
