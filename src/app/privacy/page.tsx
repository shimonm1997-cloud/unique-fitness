import type { Metadata } from "next";
import { LegalPage, Draft } from "@/components/LegalPage";

export const metadata: Metadata = { title: "מדיניות פרטיות", robots: { index: false } };

export default function Privacy() {
  return (
    <LegalPage title="מדיניות פרטיות">
      <Draft />
      <h2>איזה מידע נאסף</h2>
      <ul>
        <li>פרטים שנמסרים בטופס ההצטרפות: שם, טלפון, מייל, מתחם ומסלול.</li>
        <li>מקור ההגעה לאתר (פרמטרי UTM) ונתוני שימוש באתר – רק בהסכמה לעוגיות.</li>
      </ul>
      <h2>פרטי תשלום</h2>
      <p>התשלום מתבצע בעמוד מאובטח של חברת הסליקה. פרטי כרטיס האשראי אינם עוברים ואינם נשמרים בשרתי האתר.</p>
      <h2>כלי מדידה ופרסום</h2>
      <p>האתר עשוי להשתמש ב-Google Analytics, Google Ads ו-Meta Pixel, בכפוף להסכמתך.</p>
      <h2>יצירת קשר בנושא פרטיות</h2>
      <p>לפניות בנושא פרטיות: uniquefitness26@gmail.com · 050-7433550.</p>
      <p>TODO: תקופת שמירת מידע וזכויות עיון ותיקון – לבדיקת עורך דין.</p>
    </LegalPage>
  );
}
