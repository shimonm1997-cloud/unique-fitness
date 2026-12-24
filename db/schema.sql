-- UNIQUE – סכמת מסד נתונים (PostgreSQL). להריץ פעם אחת: psql "$DATABASE_URL" -f db/schema.sql

-- תוכניות אימון מעמוד הניהול (/admin/training). ברירות המחדל נמצאות בקוד (src/training/programs.ts);
-- כאן נשמרות גרסאות ערוכות ותוכניות חדשות.
create table if not exists training_programs (
  id         text primary key,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);
