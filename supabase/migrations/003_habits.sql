-- ============================================================================
-- Aurelia — Migration 003: Habits & Habit Logs
-- Streaks and success rates are computed from habit_logs, never stored stale.
-- ============================================================================

create table public.habits (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  name         text not null check (char_length(name) between 1 and 120),
  -- A little color/emoji identity for the habit card.
  emoji        text,
  color        text,
  frequency    text not null default 'daily'
                 check (frequency in ('daily','weekly','custom')),
  -- For weekly/custom: which weekdays count (0=Sun … 6=Sat).
  target_days  int[] default '{0,1,2,3,4,5,6}',
  -- How many times per period counts as "done" (default once).
  target_count int not null default 1 check (target_count >= 1),
  is_archived  boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index habits_user_idx on public.habits(user_id);
create index habits_user_active_idx on public.habits(user_id, is_archived);

alter table public.habits enable row level security;

create policy "Habits select own" on public.habits for select using (auth.uid() = user_id);
create policy "Habits insert own" on public.habits for insert with check (auth.uid() = user_id);
create policy "Habits update own" on public.habits for update using (auth.uid() = user_id);
create policy "Habits delete own" on public.habits for delete using (auth.uid() = user_id);

create trigger habits_set_updated_at
  before update on public.habits
  for each row execute function public.set_updated_at();

create table public.habit_logs (
  id         uuid primary key default gen_random_uuid(),
  habit_id   uuid not null references public.habits(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  -- The day this completion is counted toward (her local date).
  log_date   date not null,
  count      int not null default 1 check (count >= 1),
  created_at timestamptz not null default now(),
  -- One log row per habit per day (count holds multiples).
  unique (habit_id, log_date)
);

create index habit_logs_habit_date_idx on public.habit_logs(habit_id, log_date);
create index habit_logs_user_date_idx  on public.habit_logs(user_id, log_date);

alter table public.habit_logs enable row level security;

create policy "Habit logs select own" on public.habit_logs for select using (auth.uid() = user_id);
create policy "Habit logs insert own" on public.habit_logs for insert with check (auth.uid() = user_id);
create policy "Habit logs update own" on public.habit_logs for update using (auth.uid() = user_id);
create policy "Habit logs delete own" on public.habit_logs for delete using (auth.uid() = user_id);
