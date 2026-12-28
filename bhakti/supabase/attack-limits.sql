-- Limits against attacks (December 2026): one total for all Shree AI questions of a day, and a per-person speed limit
-- for the app's server. Safe to run more than once. Until it has run, the website and the app work as before.
create table if not exists public.rate_buckets (k text primary key, tokens double precision not null, at timestamptz not null default now());
alter table public.rate_buckets enable row level security;
revoke all on public.rate_buckets from anon, authenticated;

-- Token bucket: holds at most p_burst, refills p_per_min a minute. True when this request may go ahead.
create or replace function public.take_token(p_key text, p_burst int, p_per_min int) returns boolean
language plpgsql security definer set search_path to '' as $$
declare ok boolean;
begin
  insert into public.rate_buckets (k, tokens, at) values (p_key, p_burst, clock_timestamp()) on conflict (k) do nothing;
  update public.rate_buckets b
     set tokens = least(p_burst, b.tokens + greatest(0, extract(epoch from clock_timestamp() - b.at)) * p_per_min / 60.0) - 1, at = clock_timestamp()
   where b.k = p_key
     and least(p_burst, b.tokens + greatest(0, extract(epoch from clock_timestamp() - b.at)) * p_per_min / 60.0) >= 1
  returning true into ok;
  return coalesce(ok, false);
end $$;

-- All Shree AI questions of a day together. Counts only what is let through, so refused requests cannot fill it.
create or replace function public.take_ai_total(p_day date, p_cost int, p_max int) returns boolean
language plpgsql security definer set search_path to '' as $$
declare ok boolean;
begin
  insert into public.ai_usage (k, day, n) values ('all', p_day, 0) on conflict (k, day) do nothing;
  update public.ai_usage set n = n + p_cost where k = 'all' and day = p_day and n + p_cost <= p_max returning true into ok;
  return coalesce(ok, false);
end $$;

-- The daily clean-up also forgets idle buckets.
create or replace function public.cleanup_ai_usage() returns integer
language plpgsql security definer set search_path to '' as $$
declare removed integer;
begin
  delete from public.rate_buckets where at < now() - interval '1 day';
  delete from public.ai_answers where created_at < now() - interval '30 days';
  delete from public.ai_usage where day < ((now() at time zone 'Asia/Kolkata')::date - 30);
  get diagnostics removed = row_count;
  return removed;
end $$;

revoke all on function public.take_token(text,int,int), public.take_ai_total(date,int,int), public.cleanup_ai_usage() from public, anon, authenticated;
grant execute on function public.take_token(text,int,int), public.take_ai_total(date,int,int), public.cleanup_ai_usage() to service_role;
