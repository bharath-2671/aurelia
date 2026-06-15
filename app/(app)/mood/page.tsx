import { listMoodLogs } from "./actions";
import { MoodClient } from "./mood-client";

/** Mood — logging + weekly/monthly/yearly trends. */
export default async function MoodPage() {
  const logs = await listMoodLogs();
  return <MoodClient logs={logs} />;
}
