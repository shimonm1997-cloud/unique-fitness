-- UNIQUE – סכמת מסד נתונים (PostgreSQL). להריץ פעם אחת: psql "$DATABASE_URL" -f db/schema.sql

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
