# Aurelia — your private sky

A personal universe for goals, habits, academics, journaling, mood, dreams, and
self-care. Built on Next.js (App Router) + Supabase. Supabase is the single
source of truth — no mock data, no localStorage database, real persistence with
Row Level Security so every user only ever sees her own data.

**This app is feature-complete.** All eleven modules plus notifications are
built, with full create / read / update / delete throughout.

## One-time setup

### 1. Create a Supabase project
1. Go to https://supabase.com, sign up (free tier is plenty), and create a new
   project. Wait ~2 minutes for it to provision.

### 2. Build the database
In the Supabase dashboard: **SQL Editor → New query**. Open
[`supabase/schema.sql`](./supabase/schema.sql), paste the whole file, and run it.
That creates all 14 tables, indexes, Row Level Security, triggers, and the four
private image storage buckets in one shot.

### 3. Turn off email confirmation (recommended for a private app)
**Authentication → Providers → Email** → turn **off** "Confirm email." For a
single private user this removes a confirmation step you don't need, so your
account works the moment you create it.

### 4. Add your keys
**Settings → API**, then:
```bash
cp .env.local.example .env.local
# paste your Project URL and anon key into .env.local
```

### 5. Run it
```bash
npm install
npm run dev
```
Open http://localhost:3000. Create your account on the login screen. Once it
exists, set `ALLOW_SIGNUPS=false` in `.env.local` to lock the door.

## The modules

- **Today** — a personalized, time-aware greeting on the living dawn sky
- **Goals** — deadlines, priorities, milestones, progress, notes, cover images
- **Habits** — daily/weekly, streaks, success rates, a 7-day view
- **Timetable** — recurring weekly study/class blocks
- **Calendar** — dated events with recurrence and reminders, month view
- **Journal** — private entries with mood, tags, image upload, and search
- **Mood** — one-tap logging with weekly / monthly / yearly trends
- **Water** — daily goal, quick-add, a hydration ring, weekly history
- **Vision board** — dreams with images, organized into collections
- **Notes** — quick, colorable, pinnable, categorized notes
- **Achievements** — 12 earnable badges that gather as you use the app
- **Notifications** — in-app center + browser push, per-type toggles, quiet
  hours, and gentle reminders for goals, habits, water, and events

Every new account starts completely empty — the beautiful empty states do the
welcoming.

## Design language

**"A private sky."** A dawn gradient — deep indigo-plum night dissolving into a
warm first-light peach horizon, with aurora-teal as the single cool accent.
Glass surfaces float over a living sky that shifts with the time of day.
Feminine through warmth and softness; elegant through restraint.

- Display type: Fraunces · Body type: Inter
- Glassmorphism surfaces, framer-motion, always honoring `prefers-reduced-motion`

## Tech
Next.js 15 (App Router, React 19, Server Components + Server Actions), Supabase
(Postgres, Auth, Storage, RLS), Tailwind CSS, framer-motion, lucide-react,
date-fns.

## A note on what's been tested
The full database layer — every table, all CRUD, Row Level Security isolation,
the streak/recurrence/mood/quiet-hours logic — was verified against a real
Postgres instance during development. Image uploads are wired end-to-end and
get their first live test the first time you upload against your own Supabase
Storage.
