# Database setup

Aurelia's entire backend lives in Supabase. This folder holds the SQL that
builds it — 14 tables, indexes, constraints, Row Level Security on every table,
auto-profile creation, and four private storage buckets for images.

## The fastest path

1. Open your Supabase project → **SQL Editor** → **New query**.
2. Open [`schema.sql`](./schema.sql), copy the whole file, paste it in, and
   click **Run**. That's the complete database in one shot.
3. Go to **Table Editor** — you should see all 14 tables.
4. Go to **Storage** — you should see `avatars`, `goal-images`,
   `journal-images`, and `vision-images`.

That's it. The backend is live.

## Or run migrations individually

The `migrations/` folder has the same SQL split into ordered files
(`001` … `008`). Run them in order if you prefer to review each step, or if
you're using the Supabase CLI:

```bash
supabase db push
```

## What's guaranteed

- **Row Level Security** is on for every table. A user can only read, create,
  update, or delete her own rows. This was tested with two users: one user's
  data is completely invisible to the other, forged inserts are rejected, and
  cross-user deletes affect zero rows.
- **Profiles auto-create.** The moment someone signs up, a `profiles` row is
  created by a trigger — no app code needed.
- **Storage is per-user.** Each image bucket is private; a user can only touch
  files inside her own `<user_id>/…` folder.
- **No seed data.** Every table starts empty. New accounts begin with a blank
  universe, exactly as intended — the app's empty states do the welcoming.

## Tables at a glance

| Table | Purpose |
|---|---|
| `profiles` | Per-user profile, greeting name, sky preference |
| `goals`, `goal_milestones` | Goals with milestones, progress, deadlines, images |
| `habits`, `habit_logs` | Habits + daily completion logs (streaks computed from logs) |
| `timetable_entries` | Recurring weekly study/class blocks |
| `calendar_events` | Dated events with recurrence + reminders |
| `journal_entries` | Journal with tags, mood, images |
| `mood_logs` | Standalone mood check-ins for trends |
| `water_settings`, `water_logs` | Daily hydration goal + intake logs |
| `vision_board_items` | Dreams, images, collections |
| `notes` | Quick notes, categorized + pinnable |
| `achievements` | Earned badges (one per user per key) |
| `notification_settings`, `notifications` | Preferences + the in-app feed |
