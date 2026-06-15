-- ============================================================================
-- Aurelia — Migration 004: Timetable & Calendar
-- Timetable = recurring weekly grid (study blocks, classes).
-- Calendar   = dated events with optional recurrence + reminders.
-- ============================================================================

create table public.timetable_entries (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  title        text not null check (char_length(title) between 1 and 160),
  category     text,                       -- user-defined (Study, Class, …)
  color        text,
  -- 0=Sun … 6=Sat. The weekly slot this block repeats on.
  day_of_week  int not null check (day_of_week between 0 and 6),
  start_time   time not null,
  end_time     time not null,
  location     text,
  notes        text,
  -- Drag-and-drop ordering when slots overlap visually.
  position     int not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check (end_time > start_time)
);

create index timetable_user_idx     on public.timetable_entries(user_id);
create index timetable_user_day_idx on public.timetable_entries(user_id, day_of_week);

alter table public.timetable_entries enable row level security;

create policy "Timetable select own" on public.timetable_entries for select using (auth.uid() = user_id);
create policy "Timetable insert own" on public.timetable_entries for insert with check (auth.uid() = user_id);
create policy "Timetable update own" on public.timetable_entries for update using (auth.uid() = user_id);
create policy "Timetable delete own" on public.timetable_entries for delete using (auth.uid() = user_id);

create trigger timetable_set_updated_at
  before update on public.timetable_entries
  for each row execute function public.set_updated_at();

create table public.calendar_events (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  title         text not null check (char_length(title) between 1 and 200),
  description   text,
  category      text,
  color         text,
  starts_at     timestamptz not null,
  ends_at       timestamptz,
  all_day       boolean not null default false,
  -- Recurrence rule keyword; null = one-off.
  recurrence    text check (recurrence in ('daily','weekly','monthly','yearly')),
  -- Minutes before start to remind (null = no reminder).
  reminder_minutes int,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index calendar_user_idx       on public.calendar_events(user_id);
create index calendar_user_start_idx on public.calendar_events(user_id, starts_at);

alter table public.calendar_events enable row level security;

create policy "Calendar select own" on public.calendar_events for select using (auth.uid() = user_id);
create policy "Calendar insert own" on public.calendar_events for insert with check (auth.uid() = user_id);
create policy "Calendar update own" on public.calendar_events for update using (auth.uid() = user_id);
create policy "Calendar delete own" on public.calendar_events for delete using (auth.uid() = user_id);

create trigger calendar_set_updated_at
  before update on public.calendar_events
  for each row execute function public.set_updated_at();
