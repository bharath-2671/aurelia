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
