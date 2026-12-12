"use client";
import { useAudience } from "../AudienceProvider";
import { audienceCopy, type Audience } from "@/content/copy";

export function AudienceToggle({ className = "" }: { className?: string }) {
  const { audience, setAudience } = useAudience();
  return (
    <div role="radiogroup" aria-label="בחירת מתחם" className={`inline-flex gap-8 border-b border-white/15 ${className}`}>
      {(["men", "women"] as Audience[]).map((a) => (
        <button key={a} role="radio" aria-checked={audience === a} onClick={() => setAudience(a)}
          className={`-mb-px border-b-2 pb-3 text-[15px] font-medium transition ${audience === a ? "border-gold text-bone" : "border-transparent text-bone/50 hover:text-bone/80"}`}>
          {audienceCopy[a].label}
        </button>
      ))}
    </div>
  );
}
