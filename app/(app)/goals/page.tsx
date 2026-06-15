import { listGoals } from "./actions";
import { GoalsClient } from "./goals-client";

/** Goals — full module. Server-fetches the user's real goals from Supabase. */
export default async function GoalsPage() {
  const goals = await listGoals();
  return <GoalsClient goals={goals} />;
}
