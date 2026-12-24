import type { Metadata } from "next";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";
import { defaultContent } from "@/catalog/defaults";
import { getSiteContentForAdmin, siteContentStorageEnabled } from "@/lib/server/site-content";
import { AdminNav } from "../AdminNav";
import { SiteEditor } from "./SiteEditor";

export const metadata: Metadata = { title: "תוכן ומחירים", robots: { index: false, follow: false } };

/** מוגן ב-Basic Auth דרך src/proxy.ts, ופעולות השמירה בודקות הרשאה בעצמן. */
export default async function SiteAdmin() {
  await connection();
  const { content, edited } = await getSiteContentForAdmin();
  // קבצי מדיה שכבר נמצאים בפרויקט (public/media), לבחירה מהירה בשדות המדיה.
  const mediaFiles = await readdir(path.join(process.cwd(), "public", "media"))
    .then((f) => f.filter((n) => /\.(webp|jpe?g|png|avif|mp4|webm)$/i.test(n)).map((n) => `/media/${n}`).sort())
    .catch(() => [] as string[]);
  return (
    <main className="mx-auto max-w-[1200px] p-4 md:p-8">
      <AdminNav current="site" />
      <SiteEditor initial={content} defaults={defaultContent} edited={edited} storage={siteContentStorageEnabled()} mediaFiles={mediaFiles} />
    </main>
  );
}
