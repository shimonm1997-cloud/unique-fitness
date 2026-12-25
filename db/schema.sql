-- UNIQUE – סכמת מסד נתונים (PostgreSQL). רץ אוטומטית בכל build (scripts/migrate.mjs), או ידנית: npm run db:migrate

-- תוכניות אימון מעמוד הניהול (/admin/training). ברירות המחדל נמצאות בקוד (src/training/programs.ts);
-- כאן נשמרות גרסאות ערוכות ותוכניות חדשות.
create table if not exists training_programs (
  id         text primary key,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- תוכן האתר מממשק הניהול (/admin/site): מסלולים, מחירים, מבצעים, קישורי Arbox, טקסטים, מדיה, המלצות ושאלות.
-- כל שורה = אזור אחד (key). אזור שאין לו שורה נלקח מברירות המחדל בקוד (src/catalog/defaults.ts).
create table if not exists site_content (
  key        text primary key,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- יציאות לתשלום ב-Arbox (דרך /go/<plan>): מסלול, מתחם ומקור ההגעה.
create table if not exists checkout_clicks (
  id         bigserial primary key,
  plan_id    text not null,
  audience   text,
  utm        jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table checkout_clicks add column if not exists audience text;

-- ===== שאלוני צוות המאמנים (/admin/coaches, /q/<token>) =====

create table if not exists coaches (
  id               uuid primary key default gen_random_uuid(),
  full_name        text not null,
  email            text not null,
  phone            text not null,              -- ספרות בלבד בפורמט בינלאומי: 9725XXXXXXXX
  token            text not null unique,       -- 32 בתים אקראיים (base64url), הקישור האישי
  link_sent_at     timestamptz,                -- מתי המנהל/ת העתיק/ה או שלח/ה את הקישור
  link_sent_via    text check (link_sent_via in ('whatsapp', 'copy')),
  last_reminder_at timestamptz,
  created_at       timestamptz not null default now()
);

-- שורה לכל סבב מילוי. פתיחה מחדש יוצרת סבב חדש והתשובות הקודמות נשמרות. הסטטוס של המאמן/ת = הסבב האחרון.
create table if not exists questionnaires (
  id           uuid primary key default gen_random_uuid(),
  coach_id     uuid not null references coaches(id) on delete cascade,
  round        int  not null default 1,
  status       text not null default 'pending' check (status in ('pending', 'completed')),
  answers      jsonb,
  opened_at    timestamptz,
  submitted_at timestamptz,
  created_at   timestamptz not null default now(),
  unique (coach_id, round),
  check (status = 'pending' or (answers is not null and submitted_at is not null))
);
create unique index if not exists questionnaires_one_pending on questionnaires (coach_id) where status = 'pending';

-- התראה אחת לכל השלמה (unique) = אין מיילים כפולים. read_at = נקראה בדשבורד; email_* = מצב המייל.
create table if not exists notifications (
  id                uuid primary key default gen_random_uuid(),
  coach_id          uuid not null references coaches(id) on delete cascade,
  questionnaire_id  uuid not null references questionnaires(id) on delete cascade,
  type              text not null default 'questionnaire_completed',
  read_at           timestamptz,
  email_status      text not null default 'pending' check (email_status in ('pending', 'sending', 'sent', 'failed')),
  email_attempts    int not null default 0,
  email_attempt_at  timestamptz,
  email_sent_at     timestamptz,
  email_provider_id text,
  email_error       text,
  created_at        timestamptz not null default now(),
  unique (questionnaire_id, type)
);
create index if not exists notifications_created on notifications (created_at desc);

-- ניסיונות כניסה כושלים לאזור הניהול (הגבלת קצב). נשמר hash של ה-IP בלבד.
create table if not exists admin_login_failures (
  id      bigserial primary key,
  ip_hash text not null,
  at      timestamptz not null default now()
);
create index if not exists admin_login_failures_ip on admin_login_failures (ip_hash, at);

-- RLS בלי שום policy: גישה רק דרך השרת (בעל הטבלאות). ב-Supabase זה חוסם לגמרי את ה-API הציבורי.
alter table coaches              enable row level security;
alter table questionnaires       enable row level security;
alter table notifications        enable row level security;
alter table admin_login_failures enable row level security;
