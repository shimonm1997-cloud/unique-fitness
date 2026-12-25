"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import type { EmailStatus } from "@/lib/server/coaches";
import { readNotifications, resendNotificationEmail } from "./actions";
import { Icon } from "./ui";

type Item = { id: string; coachId: string; coachName: string; when: string; read: boolean; emailStatus: EmailStatus; emailSent: string | null; emailError: string | null };

const REFRESH_MS = 30_000;

export function NotificationsBell({ items, unread }: { items: Item[]; unread: number }) {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // רענון שקט: השלמות חדשות מופיעות בלי לטעון את העמוד מחדש.
  useEffect(() => {
    const refresh = () => document.visibilityState === "visible" && router.refresh();
    const t = setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const act = (fn: () => ReturnType<typeof readNotifications>) =>
    start(async () => {
      const r = await fn();
      setError(r.ok ? null : r.error);
    });

  return (
    <div ref={box} className="sm:relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`התראות, ${unread} לא נקראו`} className="relative flex size-11 items-center justify-center rounded-full border border-bone/15 hover:border-gold hover:text-gold-hi">
        <Icon name="bell" />
        {unread > 0 && <span className="absolute -left-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 font-num text-xs font-bold text-ink">{unread}</span>}
      </button>
      {open && (
        <div className="absolute inset-x-4 z-50 mt-2 border border-line border-t-2 border-t-gold bg-graphite shadow-2xl sm:inset-x-auto sm:left-0 sm:w-96">
          <div className="flex items-center justify-between px-4 py-3">
            <h2 className="text-base font-bold">התראות</h2>
            {unread > 0 && <button type="button" disabled={pending} onClick={() => act(() => readNotifications("all"))} className="min-h-9 text-gold-hi hover:underline">סימון הכול כנקרא</button>}
          </div>
          {error && <p role="alert" className="px-4 pb-3 text-[#ff9b8a]">{error}</p>}
          {items.length === 0 ? (
            <p className="border-t border-line px-4 py-8 text-center text-mute">כשמאמן יסיים למלא שאלון, זה יופיע כאן.</p>
          ) : (
            <ul className="max-h-[60svh] divide-y divide-line overflow-y-auto border-t border-line">
              {items.map((n) => (
                <li key={n.id} className={`px-4 py-3 ${n.read ? "" : "bg-gold/10"}`}>
                  <a href={`/admin/coaches/${n.coachId}`} className="block hover:text-gold-hi">
                    <span className="font-bold">{n.coachName}</span> השלים/ה את השאלון
                    <span className="mt-0.5 block text-mute">{n.when}</span>
                  </a>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 text-xs">
                    {n.emailStatus === "sent" && <span className="text-mute">מייל נשלח {n.emailSent}</span>}
                    {n.emailStatus === "sending" && <span className="text-mute">המייל בשליחה…</span>}
                    {(n.emailStatus === "failed" || n.emailStatus === "pending") && (
                      <>
                        <span className="text-[#ffc2b7]" dir="auto">{n.emailError ? `מייל לא נשלח: ${n.emailError}` : "המייל ממתין לשליחה"}</span>
                        <button type="button" disabled={pending} onClick={() => act(() => resendNotificationEmail(n.id))} className="min-h-9 text-gold-hi hover:underline">ניסיון נוסף</button>
                      </>
                    )}
                    {!n.read && <button type="button" disabled={pending} onClick={() => act(() => readNotifications([n.id]))} className="min-h-9 text-gold-hi hover:underline">סימון כנקראה</button>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
