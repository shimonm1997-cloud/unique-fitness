"use client";
import { useEffect, useState } from "react";
import { whatsappLink } from "@/content/site";
import { track } from "@/lib/analytics";
import { Button } from "../ui/Button";
import { useContent } from "../ContentProvider";

/** כפתור וואטסאפ צף + פס CTA דביק במובייל (מופיע אחרי גלילה מה-Hero). */
export function FloatingActions() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 0.8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const { content } = useContent();
  const discount = content.pricing.onlineDiscountPercent;
  const wa = whatsappLink("היי, הגעתי מהאתר של יוניק ואשמח לפרטים");
  return (
    <>
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_click", { place: "floating" })}
          aria-label="שיחה בוואטסאפ"
          className={`fixed bottom-24 left-4 z-40 size-12 ${show ? "grid" : "hidden md:grid"} place-items-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/40 transition hover:scale-105 md:bottom-8 md:left-8 md:size-14`}>
          <svg viewBox="0 0 24 24" className="size-6 md:size-7" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1112 21.8zM12 0a12 12 0 00-10.3 18L0 24l6.2-1.6A12 12 0 1012 0z"/></svg>
        </a>
      )}
      <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-bone/10 bg-ink/90 p-3 backdrop-blur-xl transition-transform duration-500 md:hidden ${show ? "translate-y-0" : "translate-y-full"}`}>
        <Button href="#plans" cta="sticky_join" className="w-full">{discount > 0 ? `הצטרפות · ${discount}% הנחה באתר` : "הצטרפות ל-UNIQUE"}</Button>
      </div>
    </>
  );
}
