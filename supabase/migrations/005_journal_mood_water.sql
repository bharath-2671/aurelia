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
