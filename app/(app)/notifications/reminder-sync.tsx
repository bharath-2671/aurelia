"use client";

import { useEffect, useRef } from "react";
import { generateReminders, listNotifications } from "./actions";
import { showBrowserNotification } from "@/lib/browser-notifications";

/**
 * Runs once on app load: asks the server to generate any due reminders, then
 * surfaces brand-new ones as browser notifications (if permission is granted).
 * Mounted invisibly in the app shell. Lightweight — a single round trip.
 */
export function ReminderSync({ browserEnabled }: { browserEnabled: boolean }) {
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    (async () => {
      const before = new Date().toISOString();
      const { created } = await generateReminders();
      if (created > 0 && browserEnabled) {
        // Fetch the just-created ones and show them.
        const all = await listNotifications();
        const fresh = all.filter((n) => n.created_at >= before && !n.is_read);
        for (const n of fresh.slice(0, 5)) {
          showBrowserNotification(n.title, n.body ?? undefined);
        }
      }
    })();
  }, [browserEnabled]);

  return null;
}
