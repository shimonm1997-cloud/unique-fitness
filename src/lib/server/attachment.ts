import "server-only";

/** תשובת הורדה עם שם קובץ בעברית (RFC 5987) ושם חלופי לדפדפנים ישנים. */
export function attachment(body: Buffer | string, type: string, name: string, fallback: string): Response {
  const safe = name.replace(/[\\/:*?"<>|\r\n]/g, " ");
  const encoded = encodeURIComponent(safe).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  return new Response(typeof body === "string" ? body : new Uint8Array(body), {
    headers: {
      "Content-Type": type,
      "Content-Disposition": `attachment; filename="${fallback}"; filename*=UTF-8''${encoded}`,
      "Cache-Control": "private, no-store",
    },
  });
}
