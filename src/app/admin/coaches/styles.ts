/** מחלקות הכפתורים. קובץ נפרד בלי "use client", כדי שגם רכיבי שרת יוכלו להשתמש בהן. */
export const btn = {
  gold: "inline-flex min-h-11 items-center justify-center gap-2 bg-gold px-5 font-bold text-ink transition-colors hover:bg-gold-hi disabled:opacity-60",
  ghost: "inline-flex min-h-11 items-center justify-center gap-2 border border-bone/25 px-4 transition-colors hover:border-gold hover:text-gold-hi disabled:pointer-events-none disabled:opacity-35",
  danger: "inline-flex min-h-11 items-center justify-center gap-2 bg-[#c8402b] px-5 font-bold text-white transition-colors hover:bg-[#dc4f39] disabled:opacity-60",
};
