"use client";
import { useState, useTransition } from "react";
import { sendTestEmail } from "./actions";

export function EmailStatusBar({ to, error, unsent }: { to: string | null; error: string | null; unsent: number }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const test = () =>
    start(async () => {
      const r = await sendTestEmail();
      setResult(r.ok ? { ok: true, text: "המייל התקבל אצל Resend ונמסר למשלוח. כדאי לוודא שהגיע לתיבה." } : { ok: false, text: `לא נשלח: ${r.error}` });
    });
  return (
    <div className={`mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-r-2 bg-coal/60 px-4 py-3 text-sm ${to && !unsent ? "border-gold" : "border-[#ff9b8a]"}`}>
      <span>
        {to ? <>התראות נשלחות אל <bdi className="font-bold">{to}</bdi></> : <>התראות במייל לא פעילות: {error}. התשובות וההתראות נשמרות כאן כרגיל.</>}
        {unsent > 0 && <span className="text-[#ffc2b7]"> · {unsent === 1 ? "מייל אחד ממתין לשליחה" : `${unsent} מיילים ממתינים לשליחה`}</span>}
      </span>
      {to && <button type="button" onClick={test} disabled={pending} className="min-h-9 text-gold-hi underline-offset-4 hover:underline disabled:opacity-60">{pending ? "שולח…" : "שליחת מייל בדיקה"}</button>}
      {result && <span role="status" className={result.ok ? "text-bone" : "text-[#ff9b8a]"}>{result.text}</span>}
    </div>
  );
}
