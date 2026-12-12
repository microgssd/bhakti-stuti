-- Member features: japa, reading marks, notes, guided paths + certificates, reminders, family tithi dates,
-- saved Shree AI chats, sadhana plan, member badge. Safe to run more than once.
--
-- Security model: the browser never talks to these tables. Every read and write goes through the site's
-- server routes, which check the session and the membership first and then use the service role.
-- RLS is on with no policies, and the public roles have no table rights at all (defence in depth).
-- Size model: everything is capped per member and old rows are rolled up or removed monthly.

-- ---------- badge ----------
alter table public.profiles add column if not exists member_since timestamptz;
update public.profiles set member_since = coalesce(member_since, updated_at, created_at) where member_until is not null and member_since is null;

-- New books are included in membership unless the admin unticks it.
alter table public.pdf_products alter column member_included set default true;

-- ---------- japa ----------
create table if not exists public.japa_days (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  mantra smallint not null check (mantra between 0 and 15),
  n integer not null default 0 check (n between 0 and 100000),
  primary key (user_id, day, mantra)
);
create table if not exists public.japa_totals (
  user_id uuid not null references public.profiles (id) on delete cascade,
  mantra smallint not null check (mantra between 0 and 15),
  n bigint not null default 0 check (n >= 0),
  primary key (user_id, mantra)
);

-- Adds a batch of counts for today/yesterday (checked by the server). Caps each batch and each day. Returns the day total.
create or replace function public.add_japa(p_user uuid, p_day date, p_mantra smallint, p_add integer)
returns integer language plpgsql security definer set search_path = '' as $$
declare before integer; after integer; added integer;
begin
  if p_add < 1 or p_add > 5000 then raise exception 'bad count'; end if;
  insert into public.japa_days (user_id, day, mantra, n) values (p_user, p_day, p_mantra, 0)
    on conflict (user_id, day, mantra) do nothing;
  select n into before from public.japa_days where user_id = p_user and day = p_day and mantra = p_mantra for update;
  after := least(100000, before + p_add);
  added := after - before;
  update public.japa_days set n = after where user_id = p_user and day = p_day and mantra = p_mantra;
  if added > 0 then
    insert into public.japa_totals (user_id, mantra, n) values (p_user, p_mantra, added)
      on conflict (user_id, mantra) do update set n = public.japa_totals.n + added;
  end if;
  return after;
end $$;

-- ---------- reading marks (1 = read, 2 = bookmark) and notes ----------
create table if not exists public.practice_marks (
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind smallint not null check (kind in (1, 2)),
  item text not null check (char_length(item) <= 40 and item ~ '^(gita|ram|sa|manas|kb):[a-z0-9.:-]+$'),
  at timestamptz not null default now(),
  primary key (user_id, kind, item)
);
create table if not exists public.practice_notes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  item text not null check (char_length(item) <= 40 and item ~ '^(gita|ram|sa|manas|kb):[a-z0-9.:-]+$'),
  body text not null check (char_length(body) between 1 and 2000),
  updated_at timestamptz not null default now(),
  primary key (user_id, item)
);

-- ---------- guided paths and certificates ----------
create table if not exists public.practice_paths (
  user_id uuid not null references public.profiles (id) on delete cascade,
  path text not null check (path in ('gita-18', 'sundarkand-9', 'chalisa-40')),
  started_on date not null,
  done bigint not null default 0,                      -- bit (n-1) set when day n is done
  completed_at timestamptz,
  cert_id text unique check (cert_id is null or cert_id ~ '^[A-Z0-9]{10}$'),
  cert_name text check (cert_name is null or char_length(cert_name) between 1 and 60),
  cert_at timestamptz,
  primary key (user_id, path)
);

-- ---------- reminders ----------
create table if not exists public.reminder_prefs (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  city text not null default 'kolkata' check (char_length(city) <= 20),
  tradition text not null default 'smarta' check (tradition in ('smarta', 'vaishnava')),
  kinds text[] not null default array['ekadashi', 'purnima', 'amavasya'] check (cardinality(kinds) <= 6),
  email_on boolean not null default false,
  lang text not null default 'en' check (lang in ('en', 'hi', 'bn')),
  last_sent date,
  updated_at timestamptz not null default now()
);
create index if not exists reminder_prefs_email_idx on public.reminder_prefs (email_on) where email_on;

create table if not exists public.family_dates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 60),
  kind text not null check (kind in ('birthday', 'anniversary', 'shraddha', 'other')),
  greg_date date not null,
  city text not null check (char_length(city) <= 20),
  tithi smallint not null check (tithi between 1 and 30),
  month_index smallint not null check (month_index between 0 and 11),
  next_date date,
  last_notified date,
  created_at timestamptz not null default now()
);
create index if not exists family_dates_user_idx on public.family_dates (user_id);
create index if not exists family_dates_next_idx on public.family_dates (next_date);

-- ---------- Shree AI: saved chats and sadhana plan ----------
create table if not exists public.ai_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) <= 120),
  messages jsonb not null default '[]'::jsonb check (jsonb_typeof(messages) = 'array' and jsonb_array_length(messages) <= 40 and pg_column_size(messages) < 40000),
  updated_at timestamptz not null default now()
);
create index if not exists ai_threads_user_idx on public.ai_threads (user_id, updated_at desc);

create table if not exists public.sadhana_plans (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  inputs jsonb not null,
  plan text not null check (char_length(plan) <= 8000),
  created_at timestamptz not null default now()
);

-- ---------- lock everything to the server ----------
do $$
declare t text;
begin
  foreach t in array array['japa_days','japa_totals','practice_marks','practice_notes','practice_paths','reminder_prefs','family_dates','ai_threads','sadhana_plans',
                           'payments','ai_usage','pdf_orders','pdf_files'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
-- Readable by policy only (own profile; active products); never writable from the browser.
revoke insert, update, delete, truncate, references, trigger on public.profiles from anon, authenticated;
revoke insert, update, delete, truncate, references, trigger on public.pdf_products from anon, authenticated;
revoke all on function public.add_japa(uuid, date, smallint, integer) from public, anon, authenticated;

-- ---------- monthly tidy-up (keeps the free database small) ----------
create or replace function public.cleanup_member_data()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare a int; b int; c int;
begin
  delete from public.ai_threads where updated_at < now() - interval '90 days';
  get diagnostics a = row_count;
  delete from public.japa_days where day < (now() at time zone 'Asia/Kolkata')::date - 400;   -- lifetime totals live in japa_totals
  get diagnostics b = row_count;
  delete from public.pdf_orders where status = 'created' and created_at < now() - interval '30 days';  -- abandoned checkouts
  get diagnostics c = row_count;
  return jsonb_build_object('threads', a, 'japa_days', b, 'abandoned_orders', c);
end $$;
revoke all on function public.cleanup_member_data() from public, anon, authenticated;

do $$
begin
  if exists (select 1 from cron.job where jobname = 'member-data-cleanup') then perform cron.unschedule('member-data-cleanup'); end if;
  perform cron.schedule('member-data-cleanup', '45 21 1 * *', 'select public.cleanup_member_data();');
end $$;
