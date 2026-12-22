-- Device limit: free accounts may be signed in on 1 device, members on 3.
-- Rows are written ONLY by the server (service role). Row Level Security is on with no policies,
-- so the browser (anon / authenticated keys) can neither read nor change this table.
create table if not exists public.user_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  device_id text not null check (device_id ~ '^[a-f0-9]{32}$'),
  label text,                       -- "Chrome on Windows", from the browser's user agent
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  unique (user_id, device_id)
);
create index if not exists user_devices_user_idx on public.user_devices (user_id, last_seen desc);
alter table public.user_devices enable row level security;
revoke all on public.user_devices from anon, authenticated;
