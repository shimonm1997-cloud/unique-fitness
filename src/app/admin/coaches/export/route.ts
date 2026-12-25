import type { NextRequest } from "next/server";
import { isAdmin } from "@/lib/server/admin-session";
import { coachesStorageEnabled } from "@/lib/server/coaches";
import { reportCsv, reportXlsx } from "@/lib/server/coach-report";
import { attachment } from "@/lib/server/attachment";

export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  if (!coachesStorageEnabled()) return new Response("Database is not configured", { status: 503 });
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(new Date());
  if (req.nextUrl.searchParams.get("format") === "csv") {
    return attachment(await reportCsv(), "text/csv; charset=utf-8", `שאלוני צוות ${day}.csv`, `coaches-${day}.csv`);
  }
  return attachment(await reportXlsx(), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", `שאלוני צוות ${day}.xlsx`, `coaches-${day}.xlsx`);
}
