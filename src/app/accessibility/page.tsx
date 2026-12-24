import type { Metadata } from "next";
import { LegalPage, Draft } from "@/components/LegalPage";

export const metadata: Metadata = { title: "הצהרת נגישות" };

export default function Accessibility() {
  return (
    <LegalPage title="הצהרת נגישות">
      <Draft />
      <p>האתר נבנה במטרה לעמוד בתקן הישראלי 5568 (המבוסס על WCAG 2.0 ברמה AA).</p>
      <h2>התאמות שבוצעו</h2>
      <ul>
        <li>מבנה כותרות היררכי, תמיכה מלאה בעברית ובכיוון מימין לשמאל.</li>
        <li>ניווט מלא במקלדת, סימון פוקוס בולט וקישור &quot;דילוג לתוכן&quot;.</li>
        <li>ניגודיות צבעים גבוהה וטקסט חלופי לתמונות.</li>
        <li>כיבוד הגדרת &quot;הפחתת תנועה&quot; של מערכת ההפעלה.</li>
      </ul>
      <h2>נגישות המקום</h2>
      <p>TODO: פרטי נגישות פיזית של המתחם.</p>
      <h2>רכז/ת נגישות</h2>
      <p>TODO: שם ודרכי יצירת קשר.</p>
    </LegalPage>
  );
}
