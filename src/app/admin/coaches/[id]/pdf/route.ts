import type { NextRequest } from "next/server";
import { isAdmin } from "@/lib/server/admin-session";
import { coachesStorageEnabled, getCoach } from "@/lib/server/coaches";
import { coachPdf } from "@/lib/server/coach-pdf";
import { attachment } from "@/lib/server/attachment";

export async function GET(req: NextRequest, ctx: RouteContext<"/admin/coaches/[id]/pdf">) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const data = coachesStorageEnabled() ? await getCoach((await ctx.params).id) : null;
  const round = Number(req.nextUrl.searchParams.get("round"));
  const submission = data?.submissions.find((s) => s.round === round) ?? data?.submissions[0];
  if (!data || !submission) return new Response("Not found", { status: 404 });
  const pdf = await coachPdf(data.coach, submission);
  return attachment(pdf, "application/pdf", `שאלון - ${data.coach.fullName}.pdf`, "questionnaire.pdf");
}
