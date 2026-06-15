import {
  getWaterSettings,
  listWaterLogs,
  waterHistory,
} from "./actions";
import { WaterClient } from "./water-client";

/** Water — daily goal, quick-add, hydration ring, weekly history. */
export default async function WaterPage() {
  const [settings, todayLogs, history] = await Promise.all([
    getWaterSettings(),
    listWaterLogs(),
    waterHistory(7),
  ]);
  if (!settings) return null;
  return (
    <WaterClient settings={settings} todayLogs={todayLogs} history={history} />
  );
}
