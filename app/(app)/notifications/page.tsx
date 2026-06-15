import { getNotificationSettings } from "./actions";
import { NotificationSettingsClient } from "./notification-settings-client";

/** Notification settings — push, type toggles, quiet hours. */
export default async function NotificationsPage() {
  const settings = await getNotificationSettings();
  if (!settings) return null;
  return <NotificationSettingsClient settings={settings} />;
}
