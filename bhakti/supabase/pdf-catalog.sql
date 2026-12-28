-- Bhakti-Stuti PDF catalog: products, one file per language, orders, storage buckets. Run after schema.sql.

-- A sellable PDF (one book). Prices in rupees.
create table if not exists public.pdf_products (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  name jsonb not null default '{}'::jsonb,          -- {"en": "...", "hi": "...", "bn": "..."}
  description jsonb not null default '{}'::jsonb,
  price integer not null check (price >= 0),       -- ₹ for one PDF
  mrp integer check (mrp is null or mrp >= 0),     -- optional "was" price shown struck through
  tags text[] not null default '{}',
  cover_path text,                                 -- file in the public "pdf-covers" bucket
  active boolean not null default true,            -- false = hidden from the shop
  member_included boolean not null default true,   -- members download free
  sort integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- The actual PDF for each language of a product (private "pdfs" bucket).
create table if not exists public.pdf_files (
  id bigserial primary key,
  product_slug text not null references public.pdf_products (slug) on update cascade on delete cascade,
  lang text not null check (lang in ('en', 'hi', 'hinglish', 'bn', 'or', 'ta', 'te')),
  storage_path text not null,
  file_name text not null,                         -- name the buyer's download gets
  bytes bigint,
  pages integer,
  version integer not null default 1,
  uploaded_at timestamptz not null default now(),
  unique (product_slug, lang)
);

-- One purchase of one PDF in one language.
create table if not exists public.pdf_orders (
  id uuid primary key default gen_random_uuid(),
  product_slug text not null references public.pdf_products (slug) on update cascade on delete restrict,
  lang text not null,
  user_id uuid references public.profiles (id) on delete set null,
  email text,
  amount integer not null check (amount >= 0),     -- paise
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  status text not null default 'created' check (status in ('created', 'paid', 'failed', 'refunded')),
  download_token text unique,
  downloads integer not null default 0,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists pdf_orders_user_idx on public.pdf_orders (user_id, created_at desc);
create index if not exists pdf_orders_email_idx on public.pdf_orders (lower(email), created_at desc);

drop trigger if exists pdf_products_touch on public.pdf_products;
create trigger pdf_products_touch before update on public.pdf_products for each row execute function public.touch_updated_at();

create or replace function public.bump_pdf_download(p_token text) returns integer
language sql security definer set search_path = '' as $$
  update public.pdf_orders set downloads = downloads + 1 where download_token = p_token and status = 'paid' returning downloads;
$$;
revoke all on function public.bump_pdf_download(text) from public, anon, authenticated;

-- Row-level security: the site reads and writes through the server (service role).
-- Visitors may read the active catalog only; files and orders are server-only.
alter table public.pdf_products enable row level security;
alter table public.pdf_files enable row level security;
alter table public.pdf_orders enable row level security;
drop policy if exists "read active products" on public.pdf_products;
create policy "read active products" on public.pdf_products for select to anon, authenticated using (active);

-- Storage: PDFs are private (downloads use short signed links); covers are public images.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pdfs', 'pdfs', false, 52428800, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pdf-covers', 'pdf-covers', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true;
