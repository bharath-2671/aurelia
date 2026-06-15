import { listHabits } from "./actions";
import { HabitsClient } from "./habits-client";

/** Habits — full module. Server-fetches the user's real habits + logs. */
export default async function HabitsPage() {
  const habits = await listHabits();
  return <HabitsClient habits={habits} />;
}
