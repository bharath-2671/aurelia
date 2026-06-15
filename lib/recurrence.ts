import type { CalendarEvent } from "./database.types";

/**
 * Given an event and a visible date window, return the set of "YYYY-MM-DD"
 * local date keys the event appears on (expanding recurrence). Pure and
 * timezone-light: works on local date parts of the stored start.
 */
export function occurrencesInWindow(
  event: CalendarEvent,
  windowStart: Date,
  windowEnd: Date
): string[] {
  const start = new Date(event.starts_at);
  const keys: string[] = [];

  const key = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  // Non-recurring: only its own day, if inside the window.
  if (!event.recurrence) {
    if (start >= windowStart && start <= windowEnd) keys.push(key(start));
    return keys;
  }

  // Recurring: step a cursor from the first occurrence at/after windowStart.
  const cursor = new Date(start);
  // Fast-forward cursor near the window to avoid huge loops for old events.
  let guard = 0;
  while (cursor < windowStart && guard < 4000) {
    advance(cursor, event.recurrence);
    guard++;
  }
  guard = 0;
  while (cursor <= windowEnd && guard < 1000) {
    if (cursor >= windowStart) keys.push(key(cursor));
    advance(cursor, event.recurrence);
    guard++;
  }
  return keys;
}

function advance(d: Date, rec: NonNullable<CalendarEvent["recurrence"]>) {
  switch (rec) {
    case "daily":
      d.setDate(d.getDate() + 1);
      break;
    case "weekly":
      d.setDate(d.getDate() + 7);
      break;
    case "monthly":
      d.setMonth(d.getMonth() + 1);
      break;
    case "yearly":
      d.setFullYear(d.getFullYear() + 1);
      break;
  }
}
