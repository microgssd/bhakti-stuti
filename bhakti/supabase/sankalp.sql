-- Sankalp tracker: a member's vow to keep a vrat a set number of times (Solah Somvar, Vaibhav Lakshmi, Ekadashi…).
-- Server-only like the other member tables. Safe to run more than once.
create table if not exists public.vrat_sankalps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  vrat text not null check (vrat in ('solah-somvar','santoshi-mata','vaibhav-lakshmi','mangalvar','brihaspativar','ekadashi','sawan-somvar')),
  target smallint not null check (target between 0 and 60),
  start_on date not null,
  city text not null check (char_length(city) <= 20),
  tradition text not null default 'smarta' check (tradition in ('smarta','vaishnava')),
  wish text check (wish is null or char_length(wish) <= 200),
  marks jsonb not null default '{}'::jsonb check (jsonb_typeof(marks) = 'object' and pg_column_size(marks) < 6000),
  status text not null default 'active' check (status in ('active','completed','stopped')),
  completed_at timestamptz,
  cert_id text unique check (cert_id is null or cert_id ~ '^[A-Z0-9]{10}$'),
  cert_name text check (cert_name is null or char_length(cert_name) between 1 and 60),
  cert_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists vrat_sankalps_user_idx on public.vrat_sankalps (user_id, status);
alter table public.vrat_sankalps enable row level security;
revoke all on public.vrat_sankalps from anon, authenticated;

-- Reminders can now include sankalp days.
alter table public.reminder_prefs alter column kinds set default array['ekadashi','purnima','amavasya','family','sankalp'];

-- Monthly tidy-up also removes sankalps stopped more than 180 days ago.
create or replace function public.cleanup_member_data()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare a int; b int; c int; d int;
begin
  delete from public.ai_threads where updated_at < now() - interval '90 days';
  get diagnostics a = row_count;
  delete from public.japa_days where day < (now() at time zone 'Asia/Kolkata')::date - 400;
  get diagnostics b = row_count;
  delete from public.pdf_orders where status = 'created' and created_at < now() - interval '30 days';
  get diagnostics c = row_count;
  delete from public.vrat_sankalps where status = 'stopped' and updated_at < now() - interval '180 days';
  get diagnostics d = row_count;
  return jsonb_build_object('threads', a, 'japa_days', b, 'abandoned_orders', c, 'stopped_sankalps', d);
end $$;
revoke all on function public.cleanup_member_data() from public, anon, authenticated;
