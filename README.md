# UNIQUE – מערכת תוכניות אימון וכלי וידאו

Next.js 16 · TypeScript · Tailwind 4 · PostgreSQL.

האתר השיווקי (דף הבית, הרשמה ותשלום, דפים משפטיים, מעקב) הוסר מהמאגר. הוא נשמר בהיסטוריית git: הגרסה האחרונה שלו בקומיט `9b0b632`.

## ניהול
`/admin` (Basic Auth: `ADMIN_USER` / `ADMIN_PASSWORD`). הכתובת הראשית מעבירה לשם.

## תוכניות אימון – `/admin/training`
עורך לתוכניות Full Body של הסטודיו (10 תחנות בסבב קבוע) עם בקרת איכות שרצה על כל שינוי: סדר סבב מתחנת הפתיחה, ישימות ציוד, זמן בתחנה, ארבע תבניות התנועה, עייפות בתחנות סמוכות (כולל 10→1), תחנות פתיחה שונות וחזרתיות בין תוכניות. תוכנית עם שגיאה לא נשמרת (נבדק גם בשרת). כפתור "הדפסה" מפיק גיליון נקי לתלייה.
| מה | קובץ |
|---|---|
| מפת תחנות ותרגילים (עומס מערכתי ומקומי) | `src/training/stations.ts` · מסמך: `docs/training/station-map.md` |
| תוכניות ברירת מחדל + ניתוח מקצועי | `src/training/programs.ts` |
| כללי בקרת האיכות | `src/training/validate.ts` |
| שמירה | טבלת `training_programs` (`db/schema.sql`). בלי מסד – טיוטות בדפדפן בלבד |

`npm run training:check` – בדיקת התוכניות מהטרמינל. `npm run training:sheet` – דף HTML סטטי של התוכניות (`docs/training/programs.html`).

## כלי וידאו
`video-studio/` – מדריך סגנון, סקריפטי עריכה, כתוביות ואווטאר. הלוגו לסיום הסרטונים נלקח מ-`public/brand/`.

## הרצה
```bash
cp .env.example .env.local   # למלא ערכים
psql "$DATABASE_URL" -f db/schema.sql
npm install && npm run dev
```
