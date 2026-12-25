"use client";
import { useState, useTransition } from "react";
import { saveCoach, type Result } from "./actions";
import type { CoachView } from "./CoachesBoard";
import { btn } from "./styles";
import { Dialog } from "./ui";

export function CoachDialog({ coach, onClose, onSaved }: { coach: CoachView | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ fullName: coach?.fullName ?? "", email: coach?.email ?? "", phone: coach?.phoneLabel ?? "" });
  const [result, setResult] = useState<Result | null>(null);
  const [pending, start] = useTransition();
  const errors = (result && !result.ok && result.fields) || {};

  const fields = [
    { key: "fullName", label: "שם מלא", type: "text", dir: "rtl" },
    { key: "email", label: "כתובת מייל", type: "email", dir: "ltr" },
    { key: "phone", label: "טלפון נייד", type: "tel", dir: "ltr" },
  ] as const;

  return (
    <Dialog title={coach ? "עריכת פרטים" : "מאמן חדש"} onClose={onClose}>
      <form
        noValidate
        className="mt-5 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const r = await saveCoach(coach?.id ?? null, form);
            if (r.ok) onSaved();
            else setResult(r);
          });
        }}
      >
        {fields.map((f, i) => (
          <label key={f.key} className="block">
            <span className="text-bone/85">{f.label}</span>
            <input
              type={f.type}
              dir={f.dir}
              autoFocus={i === 0}
              autoComplete="off"
              value={form[f.key]}
              onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              aria-invalid={Boolean(errors[f.key])}
              className={`mt-1.5 block h-12 w-full border bg-ink px-3 text-lg text-white focus:border-gold focus:outline-none! ${errors[f.key] ? "border-[#ff9b8a]" : "border-line"}`}
            />
            {errors[f.key] && <span className="mt-1 block text-sm text-[#ff9b8a]">{errors[f.key]}</span>}
          </label>
        ))}
        {result && !result.ok && !result.fields && <p role="alert" className="text-[#ff9b8a]">{result.error}</p>}
        <div className="flex gap-3 pt-2">
          <button disabled={pending} className={btn.gold}>{pending ? "שומר…" : coach ? "שמירה" : "הוספה ויצירת קישור"}</button>
          <button type="button" onClick={onClose} className={btn.ghost}>ביטול</button>
        </div>
      </form>
    </Dialog>
  );
}
