-- Gyan Pariksha: rank tests (9 ranks x 5 tests x 10 questions), progress, daily question, leaderboard.
-- Everything here is read and written ONLY by the server (service role). Row Level Security is on with
-- no policies, and anon/authenticated have no grants, so the browser can never read the answers
-- or change anyone's score.

create table if not exists public.quiz_questions (
  id serial primary key,
  rank smallint not null check (rank between 1 and 9),
  test smallint not null check (test between 1 and 5),
  pos smallint not null check (pos between 1 and 20),
  q jsonb not null,          -- {"en": "...", "hi": "...", "bn": "..."}
  opts jsonb not null,       -- {"en": [4], "hi": [4], "bn": [4]}
  answer smallint not null check (answer between 0 and 3),
  explain jsonb,             -- one-line fact shown after answering, same 3 languages
  topic text,
  unique (rank, test, pos)
);

create table if not exists public.quiz_attempts (
  id bigserial primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  rank smallint not null check (rank between 1 and 9),
  test smallint not null check (test between 1 and 5),
  score smallint not null check (score >= 0),
  total smallint not null check (total > 0),
  at timestamptz not null default now()
);
create index if not exists quiz_attempts_user_idx on public.quiz_attempts (user_id, at desc);

create table if not exists public.quiz_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  rank smallint not null check (rank between 1 and 9),
  test smallint not null check (test between 1 and 5),
  best smallint not null default 0,
  passed_at timestamptz,
  primary key (user_id, rank, test)
);

create table if not exists public.quiz_daily (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  correct boolean not null,
  primary key (user_id, day)
);

-- Leaderboard: people can hide themselves (Gyan Pariksha page → "Hide me from the leaderboard").
alter table public.profiles add column if not exists board_hidden boolean not null default false;

alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_progress enable row level security;
alter table public.quiz_daily enable row level security;
revoke all on public.quiz_questions, public.quiz_attempts, public.quiz_progress, public.quiz_daily from anon, authenticated;
revoke all on sequence public.quiz_questions_id_seq, public.quiz_attempts_id_seq from anon, authenticated;

-- Save a finished test: keeps the best score and the first time it was passed. Pass mark is 7 of 10.
create or replace function public.quiz_record(p_user uuid, p_rank smallint, p_test smallint, p_score smallint, p_total smallint)
returns boolean language plpgsql security definer set search_path = '' as $$
declare passed boolean := p_score * 10 >= p_total * 7;
begin
  insert into public.quiz_attempts (user_id, rank, test, score, total) values (p_user, p_rank, p_test, p_score, p_total);
  insert into public.quiz_progress (user_id, rank, test, best, passed_at)
    values (p_user, p_rank, p_test, p_score, case when passed then now() end)
    on conflict (user_id, rank, test) do update set
      best = greatest(public.quiz_progress.best, excluded.best),
      passed_at = coalesce(public.quiz_progress.passed_at, excluded.passed_at);
  return passed;
end $$;

-- Top of the board: tests passed, then total best score, then who got there first.
create or replace function public.quiz_leaderboard(p_limit integer default 50)
returns table (user_id uuid, name text, passed integer, points integer, last_pass timestamptz)
language sql stable security definer set search_path = '' as $$
  select p.id, p.name, count(*) filter (where q.passed_at is not null)::int,
         coalesce(sum(q.best), 0)::int, max(q.passed_at)
  from public.quiz_progress q join public.profiles p on p.id = q.user_id
  where not p.board_hidden
  group by p.id, p.name
  having count(*) filter (where q.passed_at is not null) > 0
  order by 3 desc, 4 desc, 5 asc
  limit least(greatest(p_limit, 1), 200)
$$;

-- Position of one person on the full board (1 = top), or null if they haven't passed a test.
create or replace function public.quiz_position(p_user uuid)
returns integer language sql stable security definer set search_path = '' as $$
  with s as (
    select q.user_id, count(*) filter (where q.passed_at is not null) as passed, sum(q.best) as points, max(q.passed_at) as last_pass
    from public.quiz_progress q join public.profiles p on p.id = q.user_id
    where not p.board_hidden or p.id = p_user
    group by q.user_id having count(*) filter (where q.passed_at is not null) > 0
  ), r as (select user_id, row_number() over (order by passed desc, points desc, last_pass asc) as pos from s)
  select pos::int from r where user_id = p_user
$$;

revoke all on function public.quiz_record(uuid, smallint, smallint, smallint, smallint) from public, anon, authenticated;
revoke all on function public.quiz_leaderboard(integer) from public, anon, authenticated;
revoke all on function public.quiz_position(uuid) from public, anon, authenticated;
