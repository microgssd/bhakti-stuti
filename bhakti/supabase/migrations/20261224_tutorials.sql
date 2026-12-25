-- Tutorial videos: titles, steps and one YouTube video per language, edited in Admin > Videos.
-- Only the website's server reads and writes this table: RLS on, no policies.
create table if not exists public.tutorials (
  id text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  grp text not null check (grp in ('how','why','new')),
  ord integer not null default 0,
  title jsonb not null default '{}'::jsonb,
  about jsonb not null default '{}'::jsonb,
  steps jsonb not null default '[]'::jsonb,
  videos jsonb not null default '{}'::jsonb,
  hidden boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.tutorials enable row level security;
revoke all on public.tutorials from anon, authenticated;
grant select, insert, update, delete on public.tutorials to service_role;
