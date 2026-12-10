-- UNIQUE FITNESS – סכמת מסד נתונים (PostgreSQL). להריץ פעם אחת: psql "$DATABASE_URL" -f db/schema.sql
create table if not exists orders (
  id               uuid primary key,
  idempotency_key  text unique not null,          -- מונע רכישות כפולות (לחיצה כפולה / רענון)
  status           text not null default 'pending' check (status in ('pending','paid','failed','cancelled','manual')),
  plan_id          text not null,
  plan_name        text not null,
  billing          text not null,
  amount_ils       numeric(10,2) not null,         -- סכום לחיוב מיידי, מחושב בשרת בלבד
  monthly_ils      numeric(10,2) not null,
  store_monthly_ils numeric(10,2) not null,
  full_name        text not null,
  phone            text not null,
  email            text not null,
  audience         text not null,
  marketing_opt_in boolean not null default false,
  utm              jsonb not null default '{}'::jsonb,
  provider         text,
  provider_ref     text,                           -- מזהה העסקה אצל ספק הסליקה
  payment_url      text,
  notified_at      timestamptz,
  created_at       timestamptz not null default now(),
  paid_at          timestamptz,
  updated_at       timestamptz not null default now()
);
create index if not exists orders_status_created on orders (status, created_at desc);
create index if not exists orders_phone on orders (phone);

create table if not exists order_events (
  id          bigserial primary key,
  order_id    uuid references orders(id) on delete cascade,
  type        text not null,                       -- created / redirect / webhook / paid / failed / notify ...
  payload     jsonb,
  created_at  timestamptz not null default now()
);
