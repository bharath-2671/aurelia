import type { Habit } from "./database.types";

/**
 * Pure habit analytics. All functions take logs as plain date strings
 * ("YYYY-MM-DD") so they're trivially testable and free of timezone surprises
 * (the caller passes the user's local dates).
 */

/** Is this habit scheduled on the given weekday (0=Sun … 6=Sat)? */
export function isScheduledOn(habit: Habit, weekday: number): boolean {
  if (habit.frequency === "daily") return true;
  return habit.target_days.includes(weekday);
}

/** Parse "YYYY-MM-DD" to a UTC date (stable, no local tz drift). */
function parse(d: string): Date {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, day));
}

function toKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setUTCDate(x.getUTCDate() + n);
  return x;
}

/**
 * Current streak: count consecutive *scheduled* days, walking backward from
 * today, that have a completion. A non-scheduled day doesn't break the streak —
 * it's simply skipped. Today not-yet-done doesn't break the streak either
 * (we start from yesterday if today is still open), so the number stays
 * encouraging during the day.
 */
export function currentStreak(
  habit: Habit,
  completedDates: Set<string>,
  today: string
): number {
  let streak = 0;
  let cursor = parse(today);

  // If today is scheduled but not yet done, don't count today against her.
  const todayWeekday = cursor.getUTCDay();
  if (isScheduledOn(habit, todayWeekday) && !completedDates.has(today)) {
    cursor = addDays(cursor, -1);
  }

  // Walk backward up to a generous bound.
  for (let i = 0; i < 3650; i++) {
    const key = toKey(cursor);
    const weekday = cursor.getUTCDay();
    if (isScheduledOn(habit, weekday)) {
      if (completedDates.has(key)) {
        streak++;
      } else {
        break;
      }
    }
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/**
 * Success rate over the trailing `windowDays` days: completions on scheduled
 * days ÷ scheduled days in the window. Returns 0–100 (integer). If no days
 * were scheduled in the window, returns null (nothing to measure yet).
 */
export function successRate(
  habit: Habit,
  completedDates: Set<string>,
  today: string,
  windowDays = 30
): number | null {
  let scheduled = 0;
  let done = 0;
  let cursor = parse(today);

  for (let i = 0; i < windowDays; i++) {
    const key = toKey(cursor);
    const weekday = cursor.getUTCDay();
    if (isScheduledOn(habit, weekday)) {
      scheduled++;
      if (completedDates.has(key)) done++;
    }
    cursor = addDays(cursor, -1);
  }

  if (scheduled === 0) return null;
  return Math.round((done / scheduled) * 100);
}

/** Longest streak ever, scanning all completed dates. */
export function longestStreak(
  habit: Habit,
  completedDates: Set<string>
): number {
  if (completedDates.size === 0) return 0;
  const sorted = Array.from(completedDates).sort();
  const earliest = parse(sorted[0]);
  const latest = parse(sorted[sorted.length - 1]);

  let best = 0;
  let run = 0;
  let cursor = earliest;
  while (cursor <= latest) {
    const weekday = cursor.getUTCDay();
    if (isScheduledOn(habit, weekday)) {
      if (completedDates.has(toKey(cursor))) {
        run++;
        best = Math.max(best, run);
      } else {
        run = 0;
      }
    }
    cursor = addDays(cursor, 1);
  }
  return best;
}
