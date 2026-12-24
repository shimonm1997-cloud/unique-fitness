"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Audience } from "@/catalog/types";
import { track } from "@/lib/analytics";

type Ctx = {
  audience: Audience;
  /** האם הגולש בחר מתחם בעצמו (או הגיע עם ?a= ממודעה). */
  chosen: boolean;
  setAudience: (a: Audience, place?: string) => void;
};

const C = createContext<Ctx>({ audience: "men", chosen: false, setAudience: () => {} });
const KEY = "uf_audience";

/** ברירת המחדל: גברים (פוקוס הקמפיין). ניתן לכפות דרך ?a=women בקישור מהמודעה. */
export function AudienceProvider({ children }: { children: ReactNode }) {
  const [audience, set] = useState<Audience>("men");
  const [chosen, setChosen] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("a");
    const saved = localStorage.getItem(KEY);
    const initial = q === "women" || q === "men" ? q : saved === "women" || saved === "men" ? saved : null;
    if (initial) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration from URL/localStorage
      set(initial);
      setChosen(true);
    }
  }, []);
  const setAudience = (a: Audience, place = "toggle") => {
    set(a);
    setChosen(true);
    localStorage.setItem(KEY, a);
    track("select_audience", { audience: a, place });
  };
  return <C.Provider value={{ audience, chosen, setAudience }}>{children}</C.Provider>;
}

export const useAudience = () => useContext(C);
