-- Applied 2026-12-14. Certificates for the app's trackers (Lokkhi Brata, Pradosh, Sankashti, Purnima,
-- Shanivar, Ravivar) when completed on the website. Same columns as vrat_sankalps.
alter table public.app_vrat_sankalps add column if not exists cert_name text check (cert_name is null or char_length(cert_name) between 2 and 60);
alter table public.app_vrat_sankalps add column if not exists cert_at timestamptz;
create unique index if not exists app_vrat_sankalps_cert_id_key on public.app_vrat_sankalps (cert_id) where cert_id is not null;
