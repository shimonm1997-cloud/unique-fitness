import { coachesStorageEnabled, markOpened } from "@/lib/server/coaches";

/** נקרא מהדפדפן של המאמן/ת. לא מתועד בטעינת העמוד עצמו, כי גם תצוגה מקדימה של וואטסאפ טוענת אותו. */
export async function POST(_req: Request, ctx: RouteContext<"/api/questionnaire/[token]/open">) {
  if (coachesStorageEnabled()) await markOpened((await ctx.params).token);
  return new Response(null, { status: 204 });
}
