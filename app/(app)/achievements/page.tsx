import { listAchievements } from "./actions";
import { AchievementsClient } from "./achievements-client";

/** Achievements gallery — earned badges + still-locked ones. */
export default async function AchievementsPage() {
  const earned = await listAchievements();
  return <AchievementsClient earned={earned} />;
}
