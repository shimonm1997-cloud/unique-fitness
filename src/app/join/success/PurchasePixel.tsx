"use client";
import { useEffect } from "react";

/** Pixel בדפדפן עם eventID = מזהה ההזמנה, כדי ש-Meta תאחד (dedupe) מול CAPI מהשרת. */
export function PurchasePixel({ orderId, value, planId }: { orderId: string; value: number; planId: string }) {
  useEffect(() => {
    const k = `uf_purchase_${orderId}`;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, "1");
    window.fbq?.("track", "Purchase", { value, currency: "ILS", content_ids: [planId] }, { eventID: orderId });
    window.dataLayer?.push({ event: "purchase_view", transaction_id: orderId, value, currency: "ILS" });
  }, [orderId, value, planId]);
  return null;
}
