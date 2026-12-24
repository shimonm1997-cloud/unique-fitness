import { NextResponse, type NextRequest } from "next/server";
import { audienceSchema } from "@/catalog/schema";
import { findPlan } from "@/catalog/select";
import { resolveCheckout } from "@/lib/checkout";
import { getSiteContent } from "@/lib/server/site-content";
import { db } from "@/lib/server/db";

/**
 * מעבר לתשלום אצל הספק (קישור רכישה ב-Arbox).
 * רושם את הקליק (מסלול, מתחם, מקור) ומפנה. כך כל יציאה לרכישה משויכת למקור,
 * גם כשהתשלום עצמו מתבצע מחוץ לאתר. במצב הכנה – חוזרים לעמוד הסיכום.
 * לא נשלחת שום קריאה ל-Arbox ולא משתנים בו נתונים.
 */
export async function GET(req: NextRequest, ctx: RouteContext<"/go/[plan]">) {
  const { plan: id } = await ctx.params;
  const content = await getSiteContent();
  const plan = findPlan(content, id);
  const a = audienceSchema.safeParse(req.nextUrl.searchParams.get("a"));
  const audience = a.success ? a.data : "men";
  if (!plan) return NextResponse.redirect(new URL("/#plans", req.url));

  const state = resolveCheckout(content, plan, audience);
  if (state.status !== "ready") {
    return NextResponse.redirect(new URL(`/join?plan=${encodeURIComponent(plan.id)}&a=${audience}`, req.url));
  }

  const sql = db();
  if (sql) {
    const attr = Object.fromEntries(
      [...req.nextUrl.searchParams].filter(([k]) => k.startsWith("utm_") || k === "fbclid" || k === "gclid").map(([k, v]) => [k, v.slice(0, 200)]),
    );
    await sql`insert into checkout_clicks (plan_id, audience, utm) values (${plan.id}, ${audience}, ${sql.json(attr)})`.catch((e) => console.error("[go]", e));
  }
  return NextResponse.redirect(state.url, 302);
}
