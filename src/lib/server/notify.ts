import "server-only";
import type { Order } from "./orders";
import { fullAddress } from "@/content/site";
import { formatILS } from "@/lib/pricing";

/**
 * הודעות אחרי רכישה. כל ערוץ פעיל רק אם הוגדרו לו מפתחות. אחרת — מדלגים (ונרשם בלוג).
 * - מייל: Resend (RESEND_API_KEY, EMAIL_FROM)
 * - וואטסאפ: WhatsApp Cloud API של Meta (WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_TEMPLATE)
 *   הודעה יזומה ללקוח מחייבת תבנית (Template) מאושרת ב-Meta.
 * - התראה לעסק: BUSINESS_NOTIFY_EMAIL
 */
export async function notifyPurchase(order: Order): Promise<{ email: boolean; whatsapp: boolean; business: boolean }> {
  const [email, whatsapp, business] = await Promise.all([
    sendEmail(order.email, "ברוכים הבאים ל-UNIQUE – פרטי ההצטרפות שלך", customerHtml(order)),
    sendWhatsAppTemplate(order),
    process.env.BUSINESS_NOTIFY_EMAIL
      ? sendEmail(process.env.BUSINESS_NOTIFY_EMAIL, `רכישה חדשה באתר: ${order.planName} – ${order.fullName}`, businessHtml(order))
      : Promise.resolve(false),
  ]);
  return { email, whatsapp, business };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function customerHtml(o: Order) {
  return `<div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.6">
  <h2>היי ${esc(o.fullName)}, איזה כיף שהצטרפת!</h2>
  <p>הרכישה של <b>${esc(o.planName)}</b> התקבלה בהצלחה (${formatILS(o.amount)}).</p>
  <p><b>מה עכשיו?</b></p>
  <ol>
    <li>נחזור אליך לתיאום האימון הראשון.</li>
    <li>לפני האימון הראשון יש למלא הצהרת בריאות.</li>
    <li>הכתובת: ${esc(fullAddress)}.</li>
  </ol>
  <p>מספר הזמנה: ${o.id}</p></div>`;
}

function businessHtml(o: Order) {
  return `<div dir="rtl" style="font-family:Arial,sans-serif">
  <p>${esc(o.fullName)} · ${esc(o.phone)} · ${esc(o.email)}</p>
  <p>${esc(o.planName)} · ${formatILS(o.amount)} · מתחם: ${o.audience === "women" ? "נשים" : "גברים"}</p>
  <p>מקור: ${esc(JSON.stringify(o.utm))}</p><p>הזמנה: ${o.id}</p></div>`;
}

async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, html }),
    });
    if (!r.ok) console.error("[notify] email", r.status, await r.text());
    return r.ok;
  } catch (e) {
    console.error("[notify] email", e);
    return false;
  }
}

/** ממיר 05X-XXXXXXX ל-9725XXXXXXXX */
export function toIntlPhone(p: string) {
  const d = p.replace(/\D/g, "");
  return d.startsWith("972") ? d : d.startsWith("0") ? `972${d.slice(1)}` : d;
}

async function sendWhatsAppTemplate(o: Order): Promise<boolean> {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const template = process.env.WHATSAPP_TEMPLATE;
  if (!token || !phoneId || !template) return false;
  try {
    const r = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: toIntlPhone(o.phone),
        type: "template",
        template: {
          name: template,
          language: { code: "he" },
          // התבנית צריכה לכלול 2 משתנים: {{1}} שם, {{2}} שם המסלול
          components: [{ type: "body", parameters: [{ type: "text", text: o.fullName }, { type: "text", text: o.planName }] }],
        },
      }),
    });
    if (!r.ok) console.error("[notify] whatsapp", r.status, await r.text());
    return r.ok;
  } catch (e) {
    console.error("[notify] whatsapp", e);
    return false;
  }
}
