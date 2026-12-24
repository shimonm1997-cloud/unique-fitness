"use client";
import type { ReactNode } from "react";
import type { MediaItem } from "@/catalog/types";

/** רכיבי טופס קטנים לממשק הניהול. */

export const inputCls = "mt-1 block w-full border border-bone/15 bg-ink px-3 py-2.5 text-sm text-bone outline-none focus:border-gold";

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="text-bone/80">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-bone/50">{hint}</span>}
    </label>
  );
}

export function Text({ label, value, onChange, hint, dir, placeholder, className }: { label: string; value: string | undefined; onChange: (v: string) => void; hint?: string; dir?: "ltr" | "rtl"; placeholder?: string; className?: string }) {
  return (
    <Field label={label} hint={hint} className={className}>
      <input className={inputCls} value={value ?? ""} dir={dir} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function Area({ label, value, onChange, hint, rows = 3 }: { label: string; value: string | undefined; onChange: (v: string) => void; hint?: string; rows?: number }) {
  return (
    <Field label={label} hint={hint}>
      <textarea className={inputCls} rows={rows} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

/** מספר. ריק → undefined (לשדות אופציונליים) או 0. */
export function Num({ label, value, onChange, hint, optional = false, step = 1, className }: { label: string; value: number | null | undefined; onChange: (v: number | undefined) => void; hint?: string; optional?: boolean; step?: number; className?: string }) {
  return (
    <Field label={label} hint={hint} className={className}>
      <input type="number" inputMode="decimal" step={step} dir="ltr" className={inputCls} value={value ?? ""}
        onChange={(e) => onChange(e.target.value === "" ? (optional ? undefined : 0) : Number(e.target.value))} />
    </Field>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm">
      <input type="checkbox" className="mt-0.5 size-4 accent-[#c2852c]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="text-bone/90">{label}</span>
        {hint && <span className="block text-xs text-bone/50">{hint}</span>}
      </span>
    </label>
  );
}

export function Select<T extends string>({ label, value, options, onChange, className }: { label: string; value: T; options: { v: T; l: string }[]; onChange: (v: T) => void; className?: string }) {
  return (
    <Field label={label} className={className}>
      <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    </Field>
  );
}

/** רשימת מחרוזות: שורה לכל פריט. */
export function Lines({ label, value, onChange, hint }: { label: string; value: string[]; onChange: (v: string[]) => void; hint?: string }) {
  return (
    <Field label={label} hint={hint ?? "שורה לכל פריט"}>
      <textarea className={inputCls} rows={Math.max(3, value.length + 1)} value={value.join("\n")}
        onChange={(e) => onChange(e.target.value.split("\n").map((s) => s.trimStart()).filter((s, i, a) => s !== "" || i === a.length - 1))}
        onBlur={(e) => onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))} />
    </Field>
  );
}

/** עורך רשימה כללי: הוספה, מחיקה והזזה. */
export function ListEditor<T>({ items, onChange, render, create, addLabel, title, max }: {
  items: T[];
  onChange: (v: T[]) => void;
  render: (item: T, set: (v: T) => void, i: number) => ReactNode;
  create: () => T;
  addLabel: string;
  title?: (item: T, i: number) => string;
  max?: number;
}) {
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const n = [...items];
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };
  return (
    <div className="space-y-3">
      {items.map((it, i) => (
        <details key={i} className="group border border-bone/10 bg-ink/40" open={items.length <= 2}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
            <span className="truncate font-medium">{title ? title(it, i) : `פריט ${i + 1}`}</span>
            <span className="flex shrink-0 items-center gap-1 text-xs" onClick={(e) => e.preventDefault()}>
              <button type="button" className="border border-bone/15 px-2 py-1 hover:border-bone/40" onClick={() => move(i, -1)} aria-label="הזזה למעלה">↑</button>
              <button type="button" className="border border-bone/15 px-2 py-1 hover:border-bone/40" onClick={() => move(i, 1)} aria-label="הזזה למטה">↓</button>
              <button type="button" className="border border-red-400/40 px-2 py-1 text-red-300 hover:border-red-400"
                onClick={() => { if (confirm("למחוק את הפריט?")) onChange(items.filter((_, k) => k !== i)); }}>מחיקה</button>
            </span>
          </summary>
          <div className="space-y-4 border-t border-bone/10 p-4">{render(it, (v) => onChange(items.map((x, k) => (k === i ? v : x))), i)}</div>
        </details>
      ))}
      {(max === undefined || items.length < max) && (
        <button type="button" onClick={() => onChange([...items, create()])} className="border border-gold/60 px-4 py-2 text-sm text-gold-hi hover:bg-gold/10">+ {addLabel}</button>
      )}
    </div>
  );
}

export function PairsEditor({ items, onChange, addLabel, max }: { items: { title: string; text: string }[]; onChange: (v: { title: string; text: string }[]) => void; addLabel: string; max?: number }) {
  return (
    <ListEditor items={items} onChange={onChange} addLabel={addLabel} max={max} create={() => ({ title: "", text: "" })} title={(p, i) => p.title || `פריט ${i + 1}`}
      render={(p, set) => (
        <>
          <Text label="כותרת" value={p.title} onChange={(title) => set({ ...p, title })} />
          <Area label="טקסט" value={p.text} onChange={(text) => set({ ...p, text })} />
        </>
      )} />
  );
}

/** שדה מדיה: תמונה / וידאו / ללא (מציג במקום רקע מותגי עם סמל הפניקס). */
export const MEDIA_LIST_ID = "media-files";

/** רשימת הקבצים לבחירה מהירה – פעם אחת בעמוד. */
export function MediaFilesList({ files }: { files: string[] }) {
  return <datalist id={MEDIA_LIST_ID}>{files.map((f) => <option key={f} value={f} />)}</datalist>;
}

export function MediaField({ label, value, onChange }: { label: string; value: MediaItem; onChange: (v: MediaItem) => void }) {
  const listId = MEDIA_LIST_ID;
  return (
    <fieldset className="border border-bone/10 p-4">
      <legend className="px-1 text-sm text-gold-hi">{label}</legend>
      <div className="grid gap-4 md:grid-cols-[10rem_1fr]">
        <Select label="סוג" value={value ? value.kind : "none"} options={[{ v: "none", l: "ללא (רקע מותגי)" }, { v: "image", l: "תמונה" }, { v: "video", l: "וידאו" }]}
          onChange={(k) => onChange(k === "none" ? null : { kind: k, src: value?.src ?? "", alt: value?.alt ?? "", position: value?.position, poster: value?.poster })} />
        {value && (
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="קובץ" hint="נתיב /media/... או כתובת https">
              <input className={inputCls} dir="ltr" list={listId} value={value.src} onChange={(e) => onChange({ ...value, src: e.target.value })} />
            </Field>
            <Text label="תיאור לנגישות (alt)" value={value.alt} onChange={(alt) => onChange({ ...value, alt })} />
            <Text label="מיקוד בתמונה" dir="ltr" placeholder="50% 30%" value={value.position} onChange={(position) => onChange({ ...value, position })} hint="מה נשאר במרכז כשהתמונה נחתכת" />
            {value.kind === "video" && (
              <Field label="תמונת פתיחה לווידאו (poster)">
                <input className={inputCls} dir="ltr" list={listId} value={value.poster ?? ""} onChange={(e) => onChange({ ...value, poster: e.target.value })} />
              </Field>
            )}
          </div>
        )}
      </div>
    </fieldset>
  );
}
