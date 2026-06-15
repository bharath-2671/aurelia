import { listTimetable } from "./actions";
import { TimetableClient } from "./timetable-client";

/** Timetable — recurring weekly blocks, server-fetched from Supabase. */
export default async function TimetablePage() {
  const entries = await listTimetable();
  return <TimetableClient entries={entries} />;
}
