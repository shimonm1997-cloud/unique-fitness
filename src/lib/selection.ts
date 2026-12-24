"use client";
import type { Audience } from "@/catalog/types";

/**
 * המסלול שנבחר נשמר בדפדפן עד המעבר לתשלום ובחזרה ממנו,
 * כדי שעמוד התודה והמדידה יידעו מה נבחר גם אם הספק לא מחזיר פרמטרים.
 */
export type Selection = { planId: string; audience: Audience; price: number; at: number };

const KEY = "uf_selection";
const TTL = 1000 * 60 * 60 * 24 * 7;

export function saveSelection(s: Omit<Selection, "at">) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...s, at: Date.now() }));
  } catch {}
}

export function readSelection(): Selection | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as Selection | null;
    if (!s || Date.now() - s.at > TTL) return null;
    return s;
  } catch {
    return null;
  }
}
