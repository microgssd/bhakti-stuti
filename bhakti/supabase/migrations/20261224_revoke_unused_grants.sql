-- These two tables are used only by the website's server. RLS (no policies) already blocked visitors; this removes the unused permissions too.
revoke all on public.vrat_dates from anon, authenticated;
revoke all on public.app_vrat_sankalps from anon, authenticated;
