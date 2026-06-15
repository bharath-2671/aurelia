import { listEvents } from "./actions";
import { CalendarClient } from "./calendar-client";

/** Calendar — dated events with recurrence, server-fetched from Supabase. */
export default async function CalendarPage() {
  const events = await listEvents();
  return <CalendarClient events={events} />;
}
