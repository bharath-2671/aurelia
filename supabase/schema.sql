-- ============================================================================
-- Aurelia — Complete Database Schema (all migrations combined)
-- Run this entire file once in the Supabase SQL Editor.
-- Idempotent-ish: designed for a fresh project. Creates all 14 tables,
-- indexes, constraints, Row Level Security, triggers, and storage buckets.
-- ============================================================================

-- ============================================================================
-- Aurelia — Migration 001: Profiles
-- Extends auth.users with app-level profile data. A row is created
-- automatically the moment a user signs up, via a trigger.
-- ============================================================================

create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text,
  -- How the app greets her. Used in personalized greetings.
  greeting_name text,
  -- Optional avatar stored in the "avatars" bucket (path, not full URL).
  avatar_path   text,
  -- Preferred theme accent / time-of-day override (null = follow real time).
  sky_override  text check (sky_override in ('dawn','day','dusk','night')),
  timezone      text default 'UTC',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by owner"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Profiles are insertable by owner"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Profiles are updatable by owner"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Profiles are deletable by owner"
  on public.profiles for delete
  using (auth.uid() = id);

-- Auto-create a profile row when a new auth user is created.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, greeting_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', null),
    coalesce(new.raw_user_meta_data->>'display_name', null)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Reusable updated_at trigger function (used across all tables).
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();
-- ============================================================================
-- Aurelia — Migration 002: Goals & Milestones
-- ============================================================================

create table public.goals (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  title        text not null check (char_length(title) between 1 and 200),
  description  text,
  category     text,                       -- free-form, user-defined
  priority     text not null default 'medium'
                 check (priority in ('low','medium','high')),
  -- 0–100 manual progress (independent of milestone completion if she wants).
  progress     int not null default 0 check (progress between 0 and 100),
  deadline     date,
  -- Optional cover image stored in the "goal-images" bucket (path only).
  image_path   text,
  notes        text,
  status       text not null default 'active'
                 check (status in ('active','completed','archived')),
  completed_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index goals_user_idx          on public.goals(user_id);
create index goals_user_status_idx   on public.goals(user_id, status);
create index goals_user_deadline_idx on public.goals(user_id, deadline);

alter table public.goals enable row level security;

create policy "Goals select own"  on public.goals for select using (auth.uid() = user_id);
create policy "Goals insert own"  on public.goals for insert with check (auth.uid() = user_id);
create policy "Goals update own"  on public.goals for update using (auth.uid() = user_id);
create policy "Goals delete own"  on public.goals for delete using (auth.uid() = user_id);

create trigger goals_set_updated_at
  before update on public.goals
  for each row execute function public.set_updated_at();

-- Milestones belong to a goal (and carry user_id for direct RLS + indexing).
create table public.goal_milestones (
  id         uuid primary key default gen_random_uuid(),
  goal_id    uuid not null references public.goals(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  title      text not null check (char_length(title) between 1 and 200),
  is_done    boolean not null default false,
  -- Ordering within a goal's milestone list.
  position   int not null default 0,
  created_at timestamptz not null default now()
);

create index milestones_goal_idx on public.goal_milestones(goal_id);
create index milestones_user_idx on public.goal_milestones(user_id);

alter table public.goal_milestones enable row level security;

create policy "Milestones select own" on public.goal_milestones for select using (auth.uid() = user_id);
create policy "Milestones insert own" on public.goal_milestones for insert with check (auth.uid() = user_id);
create policy "Milestones update own" on public.goal_milestones for update using (auth.uid() = user_id);
create policy "Milestones delete own" on public.goal_milestones for delete using (auth.uid() = user_id);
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
-- ============================================================================
-- Aurelia — Migration 005: Journal, Mood, Water
-- ============================================================================

-- ---- Journal ---------------------------------------------------------------
create table public.journal_entries (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  title      text,
  body       text not null default '',
  -- Searchable tags.
  tags       text[] not null default '{}',
  -- Optional mood attached to the entry (1=lowest … 5=highest).
  mood       int check (mood between 1 and 5),
  -- Image paths in the "journal-images" bucket.
  image_paths text[] not null default '{}',
  entry_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index journal_user_idx       on public.journal_entries(user_id);
create index journal_user_date_idx  on public.journal_entries(user_id, entry_date desc);
-- GIN index makes tag search and full-text-ish filtering fast.
create index journal_tags_idx       on public.journal_entries using gin(tags);

alter table public.journal_entries enable row level security;

create policy "Journal select own" on public.journal_entries for select using (auth.uid() = user_id);
create policy "Journal insert own" on public.journal_entries for insert with check (auth.uid() = user_id);
create policy "Journal update own" on public.journal_entries for update using (auth.uid() = user_id);
create policy "Journal delete own" on public.journal_entries for delete using (auth.uid() = user_id);

create trigger journal_set_updated_at
  before update on public.journal_entries
  for each row execute function public.set_updated_at();

-- ---- Mood (standalone quick logs, separate from journal) --------------------
create table public.mood_logs (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  -- 1=lowest … 5=highest.
  mood       int not null check (mood between 1 and 5),
  note       text,
  logged_at  timestamptz not null default now(),
  log_date   date not null default current_date,
  created_at timestamptz not null default now()
);

create index mood_user_date_idx on public.mood_logs(user_id, log_date desc);

alter table public.mood_logs enable row level security;

create policy "Mood select own" on public.mood_logs for select using (auth.uid() = user_id);
create policy "Mood insert own" on public.mood_logs for insert with check (auth.uid() = user_id);
create policy "Mood update own" on public.mood_logs for update using (auth.uid() = user_id);
create policy "Mood delete own" on public.mood_logs for delete using (auth.uid() = user_id);

-- ---- Water: one settings row per user + per-intake logs ---------------------
create table public.water_settings (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  -- Daily goal in millilitres.
  daily_goal_ml  int not null default 2000 check (daily_goal_ml > 0),
  -- Size of the default "one glass" quick-add button.
  glass_size_ml  int not null default 250 check (glass_size_ml > 0),
  updated_at     timestamptz not null default now()
);

alter table public.water_settings enable row level security;

create policy "Water settings select own" on public.water_settings for select using (auth.uid() = user_id);
create policy "Water settings insert own" on public.water_settings for insert with check (auth.uid() = user_id);
create policy "Water settings update own" on public.water_settings for update using (auth.uid() = user_id);
create policy "Water settings delete own" on public.water_settings for delete using (auth.uid() = user_id);

create trigger water_settings_set_updated_at
  before update on public.water_settings
  for each row execute function public.set_updated_at();

create table public.water_logs (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  amount_ml  int not null check (amount_ml > 0),
  log_date   date not null default current_date,
  logged_at  timestamptz not null default now()
);

create index water_user_date_idx on public.water_logs(user_id, log_date desc);

alter table public.water_logs enable row level security;

create policy "Water logs select own" on public.water_logs for select using (auth.uid() = user_id);
create policy "Water logs insert own" on public.water_logs for insert with check (auth.uid() = user_id);
create policy "Water logs update own" on public.water_logs for update using (auth.uid() = user_id);
create policy "Water logs delete own" on public.water_logs for delete using (auth.uid() = user_id);
-- ============================================================================
-- Aurelia — Migration 006: Vision Board, Notes, Achievements
-- ============================================================================

-- ---- Vision Board ----------------------------------------------------------
create table public.vision_board_items (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 200),
  description text,
  -- Optional grouping into named collections (free-form).
  collection  text,
  -- Image path in the "vision-images" bucket.
  image_path  text,
  -- Masonry ordering.
  position    int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index vision_user_idx on public.vision_board_items(user_id);
create index vision_user_collection_idx on public.vision_board_items(user_id, collection);

alter table public.vision_board_items enable row level security;

create policy "Vision select own" on public.vision_board_items for select using (auth.uid() = user_id);
create policy "Vision insert own" on public.vision_board_items for insert with check (auth.uid() = user_id);
create policy "Vision update own" on public.vision_board_items for update using (auth.uid() = user_id);
create policy "Vision delete own" on public.vision_board_items for delete using (auth.uid() = user_id);

create trigger vision_set_updated_at
  before update on public.vision_board_items
  for each row execute function public.set_updated_at();

-- ---- Notes -----------------------------------------------------------------
create table public.notes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  title      text,
  body       text not null default '',
  category   text,
  color      text,
  is_pinned  boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index notes_user_idx on public.notes(user_id);
create index notes_user_pinned_idx on public.notes(user_id, is_pinned);

alter table public.notes enable row level security;

create policy "Notes select own" on public.notes for select using (auth.uid() = user_id);
create policy "Notes insert own" on public.notes for insert with check (auth.uid() = user_id);
create policy "Notes update own" on public.notes for update using (auth.uid() = user_id);
create policy "Notes delete own" on public.notes for delete using (auth.uid() = user_id);

create trigger notes_set_updated_at
  before update on public.notes
  for each row execute function public.set_updated_at();

-- ---- Achievements ----------------------------------------------------------
-- Earned badges / milestones. "key" identifies the achievement type so the
-- app can award each one once (unique per user + key).
create table public.achievements (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  key         text not null,            -- e.g. 'first_goal', 'streak_7'
  title       text not null,
  description text,
  icon        text,
  earned_at   timestamptz not null default now(),
  unique (user_id, key)
);

create index achievements_user_idx on public.achievements(user_id, earned_at desc);

alter table public.achievements enable row level security;

create policy "Achievements select own" on public.achievements for select using (auth.uid() = user_id);
create policy "Achievements insert own" on public.achievements for insert with check (auth.uid() = user_id);
create policy "Achievements update own" on public.achievements for update using (auth.uid() = user_id);
create policy "Achievements delete own" on public.achievements for delete using (auth.uid() = user_id);
-- ============================================================================
-- Aurelia — Migration 007: Notifications
-- One settings row per user (types, quiet hours) + a notifications feed
-- that powers the in-app notification center and history.
-- ============================================================================

create table public.notification_settings (
  user_id              uuid primary key references auth.users(id) on delete cascade,
  -- Master switch for browser push.
  browser_enabled      boolean not null default false,
  -- Per-type toggles.
  goal_reminders       boolean not null default true,
  habit_reminders      boolean not null default true,
  water_reminders      boolean not null default true,
  event_reminders      boolean not null default true,
  achievement_alerts   boolean not null default true,
  -- Quiet hours (no notifications between these local times). Null = off.
  quiet_start          time,
  quiet_end            time,
  -- How often nudge-style reminders may fire, in minutes.
  reminder_frequency_min int not null default 60 check (reminder_frequency_min > 0),
  updated_at           timestamptz not null default now()
);

alter table public.notification_settings enable row level security;

create policy "Notif settings select own" on public.notification_settings for select using (auth.uid() = user_id);
create policy "Notif settings insert own" on public.notification_settings for insert with check (auth.uid() = user_id);
create policy "Notif settings update own" on public.notification_settings for update using (auth.uid() = user_id);
create policy "Notif settings delete own" on public.notification_settings for delete using (auth.uid() = user_id);

create trigger notif_settings_set_updated_at
  before update on public.notification_settings
  for each row execute function public.set_updated_at();

create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  type       text not null
               check (type in ('goal','habit','water','event','achievement','system')),
  title      text not null,
  body       text,
  -- Optional deep link into the app (e.g. '/goals/<id>').
  link       text,
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);

create index notifications_user_idx      on public.notifications(user_id, created_at desc);
create index notifications_user_unread_idx on public.notifications(user_id, is_read);

alter table public.notifications enable row level security;

create policy "Notifications select own" on public.notifications for select using (auth.uid() = user_id);
create policy "Notifications insert own" on public.notifications for insert with check (auth.uid() = user_id);
create policy "Notifications update own" on public.notifications for update using (auth.uid() = user_id);
create policy "Notifications delete own" on public.notifications for delete using (auth.uid() = user_id);
-- ============================================================================
-- Aurelia — Migration 008: Storage Buckets
-- Four private buckets for user images. Files are organized as
-- "<user_id>/<filename>", and policies ensure a user can only touch
-- objects inside her own folder (first path segment = her auth.uid()).
-- ============================================================================

insert into storage.buckets (id, name, public)
values
  ('avatars',        'avatars',        false),
  ('goal-images',    'goal-images',    false),
  ('journal-images', 'journal-images', false),
  ('vision-images',  'vision-images',  false)
on conflict (id) do nothing;

do $outer$
declare
  b text;
  buckets text[] := array['avatars','goal-images','journal-images','vision-images'];
  owner_check text;
begin
  foreach b in array buckets loop
    owner_check := format(
      'bucket_id = %L and (storage.foldername(name))[1] = auth.uid()::text', b
    );

    execute format(
      'create policy %I on storage.objects for select using (%s)',
      b || '_select_own', owner_check
    );
    execute format(
      'create policy %I on storage.objects for insert with check (%s)',
      b || '_insert_own', owner_check
    );
    execute format(
      'create policy %I on storage.objects for update using (%s)',
      b || '_update_own', owner_check
    );
    execute format(
      'create policy %I on storage.objects for delete using (%s)',
      b || '_delete_own', owner_check
    );
  end loop;
end
$outer$;
