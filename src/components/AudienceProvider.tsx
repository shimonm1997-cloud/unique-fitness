"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Audience } from "@/content/copy";
import { track } from "@/lib/analytics";

const Ctx = createContext<{ audience: Audience; setAudience: (a: Audience) => void }>({ audience: "men", setAudience: () => {} });
const KEY = "uf_audience";

/** ברירת המחדל: גברים (פוקוס הקמפיין). ניתן לכפות דרך ?a=women בקישור מהמודעה. */
export function AudienceProvider({ children }: { children: ReactNode }) {
  const [audience, set] = useState<Audience>("men");
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("a");
    const saved = localStorage.getItem(KEY);
    const initial = q === "women" || q === "men" ? q : saved === "women" || saved === "men" ? saved : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration from URL/localStorage
    if (initial) set(initial);
  }, []);
  const setAudience = (a: Audience) => {
    set(a);
    localStorage.setItem(KEY, a);
    track("select_audience", { audience: a });
  };
  return <Ctx.Provider value={{ audience, setAudience }}>{children}</Ctx.Provider>;
}

export const useAudience = () => useContext(Ctx);
