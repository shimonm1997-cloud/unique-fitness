import { redirect } from "next/navigation";

/** האתר השיווקי הוסר. הכתובת הראשית מעבירה לאזור הניהול (מוגן בסיסמה). */
export default function Home() {
  redirect("/admin/training");
}
