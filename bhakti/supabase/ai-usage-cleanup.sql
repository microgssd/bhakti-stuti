-- Monthly clean-up of Shree AI daily counters (already applied to the live project).
-- Runs at 21:30 UTC on the 1st of each month (03:00 India time on the 2nd); keeps the last 30 days.
create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;

create or replace function public.cleanup_ai_usage() returns integer
language plpgsql security definer set search_path = '' as $$
declare removed integer;
begin
  delete from public.ai_usage where day < ((now() at time zone 'Asia/Kolkata')::date - 30);
  get diagnostics removed = row_count;
  return removed;
end $$;
revoke all on function public.cleanup_ai_usage() from public, anon, authenticated;

do $$
begin
  if exists (select 1 from cron.job where jobname = 'shree-ai-usage-cleanup') then
    perform cron.unschedule('shree-ai-usage-cleanup');
  end if;
  perform cron.schedule('shree-ai-usage-cleanup', '30 21 1 * *', 'select public.cleanup_ai_usage();');
end $$;

-- Check past runs:  select * from cron.job_run_details order by start_time desc limit 5;
