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
