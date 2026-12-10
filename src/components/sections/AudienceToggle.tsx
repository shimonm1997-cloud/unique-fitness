"use client";
import { useAudience } from "../AudienceProvider";
import { audienceCopy, type Audience } from "@/content/copy";

export function AudienceToggle({ className = "" }: { className?: string }) {
  const { audience, setAudience } = useAudience();
  return (
    <div role="radiogroup" aria-label="בחירת מתחם" className={`inline-flex rounded-full border border-white/15 bg-white/[.04] p-1 backdrop-blur ${className}`}>
      {(["men", "women"] as Audience[]).map((a) => (
        <button key={a} role="radio" aria-checked={audience === a} onClick={() => setAudience(a)}
          className={`h-10 rounded-full px-5 text-sm font-bold transition ${audience === a ? "bg-gold-grad text-ink" : "text-bone/70 hover:text-bone"}`}>
          {audienceCopy[a].label}
        </button>
      ))}
    </div>
  );
}
