-- Bhakti-Stuti accounts and membership. Run once (Supabase → SQL Editor), before pdf-catalog.sql.
-- All writes happen on the server with the service-role key; signed-in users can only read their own profile.

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- One row per signed-in user (created by the trigger below the moment they sign up).
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_seen timestamptz,
  last_ip text,                          -- written by the server from request headers only
  last_city text,
  last_region text,
  last_country text,
  member_until timestamptz,              -- membership is active while this is in the future
  razorpay_subscription_id text,
  subscription_status text check (subscription_status is null or subscription_status in
    ('created', 'authenticated', 'active', 'pending', 'halted', 'cancelled', 'completed', 'expired', 'paused'))
);
create index if not exists profiles_created_idx on public.profiles (created_at desc);
create index if not exists profiles_sub_idx on public.profiles (razorpay_subscription_id);
create index if not exists profiles_member_until_idx on public.profiles (member_until);
drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();

alter table public.profiles enable row level security;
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
-- No insert/update/delete policies: users can never change member_until, subscription or IP fields.

-- Create the profile as soon as someone signs up (the app also upserts it after Google sign-in).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  )
  on conflict (id) do nothing;
  return new;
end $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Every membership payment, as confirmed by Razorpay (server only; raw webhook data never exposed).
create table if not exists public.payments (
  id bigserial primary key,
  user_id uuid references public.profiles (id) on delete set null,
  razorpay_payment_id text unique,
  razorpay_subscription_id text,
  amount integer check (amount is null or amount >= 0),   -- paise (19900 = ₹199)
  status text check (status is null or status in ('created', 'authorized', 'captured', 'refunded', 'failed')),
  created_at timestamptz not null default now(),
  raw jsonb
);
create index if not exists payments_user_idx on public.payments (user_id);
create index if not exists payments_created_idx on public.payments (created_at desc);
alter table public.payments enable row level security;   -- no policies: server only

-- Daily Shree AI question count for free users. "day" is the India (IST) date, set by the server.
create table if not exists public.ai_usage (
  k text not null,                       -- "u:<user id>" or "ip:<address>", built by the server
  day date not null,
  n integer not null default 0,
  primary key (k, day)
);
alter table public.ai_usage enable row level security;   -- no policies: server only

-- Counts every attempt (including ones over the limit); the server refuses when the result exceeds the quota.
create or replace function public.bump_ai_usage(p_key text, p_day date) returns integer
language sql security definer set search_path = '' as $$
  insert into public.ai_usage (k, day, n) values (p_key, p_day, 1)
  on conflict (k, day) do update set n = public.ai_usage.n + 1
  returning n;
$$;
revoke all on function public.bump_ai_usage(text, date) from public, anon, authenticated;

-- Private storage for members' PDFs. No storage policies: only the server can sign download links.
insert into storage.buckets (id, name, public) values ('member-pdfs', 'member-pdfs', false)
on conflict (id) do update set public = false;
