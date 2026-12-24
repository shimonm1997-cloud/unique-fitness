"use client";
import { useAudience } from "../AudienceProvider";
import { useContent } from "../ContentProvider";
import { AUDIENCES } from "@/catalog/schema";

export function AudienceToggle({ className = "", place = "toggle" }: { className?: string; place?: string }) {
  const { audience, setAudience } = useAudience();
  const { content } = useContent();
  return (
    <div role="radiogroup" aria-label="בחירת מתחם" className={`inline-flex gap-8 border-b border-bone/15 ${className}`}>
      {AUDIENCES.map((a) => (
        <button key={a} role="radio" aria-checked={audience === a} onClick={() => setAudience(a, place)}
          className={`-mb-px border-b-2 pb-3 text-[15px] font-medium transition ${audience === a ? "border-gold text-bone" : "border-transparent text-bone/60 hover:text-bone/80"}`}>
          {content.copy[a].label}
        </button>
      ))}
    </div>
  );
}
