-- Run this in Supabase SQL Editor.
-- The application accesses this table only through server-side API routes.
-- Do not expose the service-role key to the browser or commit it to GitHub.

create extension if not exists pgcrypto;

create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  steam_id varchar(17) not null check (steam_id ~ '^[0-9]{17}$'),
  training_date timestamptz not null default now(),
  category text not null check (char_length(category) <= 80),
  duration_minutes integer check (duration_minutes between 1 and 1440),
  notes text check (char_length(notes) <= 2000),
  created_at timestamptz not null default now()
);

create index if not exists workouts_steam_id_date_idx
  on public.workouts (steam_id, training_date desc);

alter table public.workouts enable row level security;

-- No anon/authenticated policies are intentionally created.
-- Browser clients must not query this table directly.
-- Server routes validate the signed, HttpOnly session and always scope queries
-- to the Steam ID from that session. The service-role key is server-only.
