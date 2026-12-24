-- Saved Shree AI answers (30 days). Only the website's server reads and writes this table: RLS on, no policies.
create table if not exists public.ai_answers (
  k text primary key check (length(k) = 64),
  lang text not null,
  sources jsonb not null default '[]'::jsonb,
  body text not null,
  next jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.ai_answers enable row level security;
revoke all on public.ai_answers from anon, authenticated;
create index if not exists ai_answers_created_idx on public.ai_answers (created_at);

create or replace function public.cleanup_ai_usage() returns integer
language plpgsql security definer set search_path = '' as $$
declare removed integer;
begin
  delete from public.ai_answers where created_at < now() - interval '30 days';
  delete from public.ai_usage where day < ((now() at time zone 'Asia/Kolkata')::date - 30);
  get diagnostics removed = row_count;
  return removed;
end $$;
revoke all on function public.cleanup_ai_usage() from public, anon, authenticated;
