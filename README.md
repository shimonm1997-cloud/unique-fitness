# UNIQUE FITNESS – אתר מכירות

Next.js 16 · TypeScript · Tailwind 4 · PostgreSQL. מותאם מובייל, RTL, נגישות ו-SEO.

## מבנה המשפך (עמוד הבית)
Hero (בחירת מתחם) → בעיה → השיטה → למה יוניק + מיתוסים → שמעון וגלית → הוכחות חברתיות → שאלון התאמה → מסלולים → FAQ → CTA סופי.
בכל עמוד: כפתור וואטסאפ צף + פס הצטרפות דביק במובייל. קישור ממודעה יכול לכפות מתחם: `/?a=women`.

## איפה משנים תוכן
| מה | קובץ |
|---|---|
| מחירים, מסלולים, הנחת אתר (10%), עיגול | `src/content/plans.ts` |
| טקסטים שיווקיים, יתרונות, מיתוסים, FAQ | `src/content/copy.ts` |
| המלצות מתאמנים (אמיתיות, באישור) | `src/content/testimonials.ts` |
| תמונות / סרטונים | `public/media/` + `src/content/media.ts` |
| כתובת וערוצי תקשורת | `.env` (ראו `.env.example`) |
| לוגו | `public/brand/logo.png` (מקורי, רקע שקוף) · סמל: `public/brand/mark.png` |
| צבעי מותג | `src/app/globals.css` (`@theme`) · זהב: `#C2852C` |

## רכישה
1. `/join?plan=<id>` – טופס (ולידציה, honeypot, rate-limit, מפתח idempotency נגד כפילויות).
2. `POST /api/checkout` – מחיר מחושב בשרת בלבד → הזמנה ב-DB → עמוד תשלום אצל ספק הסליקה.
3. `POST /api/payments/webhook` – אישור תשלום רק מהספק (חתימה). מעבר ל-paid פעם אחת → מייל/וואטסאפ + המרות שרת (Meta CAPI, GA4 MP).
4. `/join/success` – מציג הצלחה רק להזמנה ששולמה. Pixel עם eventID=מזהה הזמנה (dedupe מול CAPI).

**כל עוד אין DB + ספק סליקה מוגדרים**: הטופס מעביר את הלקוח לוואטסאפ עם כל הפרטים והמחיר (לא מוצגת סליקה שאינה פעילה).

### חיבור ספק סליקה
לממש `PaymentProvider` (`src/lib/payments/types.ts`) בקובץ חדש, לרשום ב-`src/lib/payments/index.ts`, ולהגדיר `PAYMENT_PROVIDER`.

## מדידה
אירועים: `cta_click`, `select_audience`, `view_plans`, `select_plan`, `quiz_start/answer/complete`, `begin_checkout`, `checkout_form_start`, `add_payment_info`, `checkout_abandon`, `lead_submit`, `whatsapp_click`, `purchase` (שרת).
UTM / fbclid / gclid נשמרים מהכניסה ונכתבים להזמנה. Consent Mode v2 + באנר עוגיות.

## ניהול
`/admin` (Basic Auth: `ADMIN_USER` / `ADMIN_PASSWORD`) – רכישות, הכנסות, עסקאות שלא הושלמו, מקור לכל רכישה.

### תוכניות אימון – `/admin/training`
עורך לתוכניות Full Body של הסטודיו (10 תחנות בסבב קבוע) עם בקרת איכות שרצה על כל שינוי: סדר סבב מתחנת הפתיחה, ישימות ציוד, זמן בתחנה, ארבע תבניות התנועה, עייפות בתחנות סמוכות (כולל 10→1), תחנות פתיחה שונות וחזרתיות בין תוכניות. תוכנית עם שגיאה לא נשמרת (נבדק גם בשרת). כפתור "הדפסה" מפיק גיליון נקי לתלייה.
| מה | קובץ |
|---|---|
| מפת תחנות ותרגילים (עומס מערכתי ומקומי) | `src/training/stations.ts` · מסמך: `docs/training/station-map.md` |
| תוכניות ברירת מחדל + ניתוח מקצועי | `src/training/programs.ts` |
| כללי בקרת האיכות | `src/training/validate.ts` |
| שמירה | טבלת `training_programs` (`db/schema.sql`). בלי מסד – טיוטות בדפדפן בלבד |

`npm run training:check` – בדיקת התוכניות מהטרמינל. `npm run training:sheet` – דף HTML סטטי של התוכניות (`docs/training/programs.html`).

## הרצה
```bash
cp .env.example .env.local   # למלא ערכים
psql "$DATABASE_URL" -f db/schema.sql
npm install && npm run dev
```
פריסה מומלצת: Vercel + Neon Postgres.
