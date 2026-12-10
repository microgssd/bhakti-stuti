-- Purchase records for PDF sales: who bought what, when, for how much, with a Sale ID and a Customer ID.
-- Safe to run more than once. Only the server (service role) reads or writes pdf_orders; RLS stays on with no public policy.

alter table public.pdf_orders
  add column if not exists sale_id      text,        -- e.g. BS-261210-7K3Q9F, given when payment is confirmed
  add column if not exists customer_id  text,        -- e.g. C-4F9A21B7, the same for every purchase by the same buyer
  add column if not exists buyer_name   text,
  add column if not exists phone        text,
  add column if not exists pay_method   text,        -- upi / card / netbanking / wallet …
  add column if not exists product_name text,        -- book title at the time of sale
  add column if not exists fee          integer,     -- Razorpay fee in paise (includes tax)
  add column if not exists tax          integer,     -- GST on the fee in paise
  add column if not exists currency     text not null default 'INR';

create unique index if not exists pdf_orders_sale_id_key on public.pdf_orders (sale_id);
create index if not exists pdf_orders_paid_at_idx     on public.pdf_orders (paid_at desc);
create index if not exists pdf_orders_customer_idx    on public.pdf_orders (customer_id);
create index if not exists pdf_orders_email_idx       on public.pdf_orders (lower(email));

-- Orders that were already paid before this change get IDs too.
update public.pdf_orders o
set sale_id = 'BS-' || to_char(coalesce(o.paid_at, o.created_at) at time zone 'Asia/Kolkata', 'YYMMDD') || '-'
              || upper(substr(md5(o.id::text), 1, 6)),
    customer_id = coalesce(o.customer_id, 'C-' || upper(substr(md5(coalesce(lower(trim(o.email)), o.user_id::text, o.id::text)), 1, 8))),
    product_name = coalesce(o.product_name, (select p.name->>'en' from public.pdf_products p where p.slug = o.product_slug))
where o.status = 'paid' and o.sale_id is null;

alter table public.pdf_orders enable row level security;
