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
