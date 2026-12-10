import type { Metadata } from "next";
import { LegalPage, Draft } from "@/components/LegalPage";

export const metadata: Metadata = { title: "תקנון ותנאי ביטול", robots: { index: false } };

export default function Terms() {
  return (
    <LegalPage title="תקנון ותנאי ביטול">
      <Draft />
      <h2>מסלולים חודשיים</h2>
      <p>המסלולים החודשיים הם חודש בחודשו. בביטול יחויב גם החודש העוקב.</p>
      <h2>חודש היכרות</h2>
      <p>חודש היכרות של עד 3 אימונים בשבוע, ללא התחייבות.</p>
      <h2>מנויי התמדה (חצי שנתי / שנתי)</h2>
      <p>TODO: תנאי ביטול והקפאה – ימולאו לפי מדיניות העסק.</p>
      <h2>ביטול עסקה שבוצעה באתר</h2>
      <p>TODO: נוסח בהתאם לחוק הגנת הצרכן (עסקת מכר מרחוק / עסקה מתמשכת) – לבדיקת עורך דין.</p>
      <h2>הצהרת בריאות</h2>
      <p>לפני האימון הראשון יש למלא הצהרת בריאות.</p>
    </LegalPage>
  );
}
