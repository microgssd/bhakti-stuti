-- Katha: children's stories (EN/HI/BN). Read only by the server (service role); RLS on, no client grants.
create table if not exists public.katha_stories (
  slug text primary key check (slug ~ '^[a-z0-9-]{2,60}$'),
  grp text not null check (grp in ('avatars','ramayana','mahabharata','devotees','ganesha-krishna','shiva-devi','saints')),
  ord smallint not null default 0,
  age smallint not null default 5,
  minutes smallint not null default 6,
  title jsonb not null,
  summary jsonb not null,
  lesson jsonb not null,
  pages jsonb not null,          -- [{ "en": "...", "hi": "...", "bn": "..." }, ...]; page N's painting is art/katha/<slug>/NN.svg
  published boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.katha_stories enable row level security;
revoke all on public.katha_stories from anon, authenticated;
