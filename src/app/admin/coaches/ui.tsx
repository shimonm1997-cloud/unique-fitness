"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** רכיבי בסיס משותפים לדשבורד הצוות. */

const paths = {
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  whatsapp: "M4 20l1.4-4.2A8 8 0 1 1 8.3 18.7zM9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.8-2.200-1-1 .9c-1-.5-1.9-1.4-2.400-2.400l.9-1-1-2.200z",
  bell: "M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 21h4",
  clock: "M12 7v5l3.5 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",
  more: "M12 5.5v.01M12 12v.01M12 18.5v.01",
  plus: "M12 5v14M5 12h14",
  check: "M5 12.5l4.5 4.5L19 7.5",
  download: "M12 4v11M7 10.5l5 5 5-5M4 20h16",
  print: "M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z",
  search: "M16 16l4.5 4.5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0z",
  close: "M6 6l12 12M18 6L6 18",
};

export function Icon({ name, className = "size-5" }: { name: keyof typeof paths; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth={name === "more" ? 3 : 1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

/** חלון מודאלי על בסיס <dialog> (לכידת פוקוס ו-Escape מובנים). */
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto w-[min(30rem,calc(100vw-2rem))] border border-line border-t-2 border-t-gold bg-coal p-0 text-bone backdrop:bg-black/70 backdrop:backdrop-blur-sm open:animate-rise"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="display text-4xl text-white">{title}</h2>
          <button type="button" onClick={onClose} aria-label="סגירה" className="-m-2 flex size-11 items-center justify-center text-mute hover:text-white"><Icon name="close" /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function StatusBadge({ status, opened }: { status: "pending" | "completed"; opened: boolean }) {
  if (status === "completed")
    return <span className="inline-flex items-center gap-1.5 whitespace-nowrap bg-gold px-2.5 py-1 text-sm font-bold text-ink"><Icon name="check" className="size-4" />הושלם</span>;
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap border border-bone/40 px-2.5 py-1 text-sm text-bone"><Icon name="clock" className="size-4" />ממתין</span>
      <span className="text-xs text-mute">{opened ? "הקישור נפתח" : "עוד לא נפתח"}</span>
    </span>
  );
}
