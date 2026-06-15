"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type {
  NotificationSettings,
  AppNotification,
  NotificationType,
} from "@/lib/database.types";

async function uid() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, userId: user?.id ?? null };
}

// ---- Settings --------------------------------------------------------------

/** Get settings, creating a default row on first access. */
export async function getNotificationSettings(): Promise<NotificationSettings | null> {
  const { supabase, userId } = await uid();
  if (!userId) return null;

  const { data } = await supabase
    .from("notification_settings")
    .select("*")
    .eq("user_id", userId)
    .single();
  if (data) return data as NotificationSettings;

  const { data: created } = await supabase
    .from("notification_settings")
    .insert({ user_id: userId })
    .select()
    .single();
  return (created as NotificationSettings) ?? null;
}

export interface SettingsInput {
  browser_enabled?: boolean;
  goal_reminders?: boolean;
  habit_reminders?: boolean;
  water_reminders?: boolean;
  event_reminders?: boolean;
  achievement_alerts?: boolean;
  quiet_start?: string | null;
  quiet_end?: string | null;
  reminder_frequency_min?: number;
}

export async function updateNotificationSettings(input: SettingsInput) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const { error } = await supabase
    .from("notification_settings")
    .upsert({ user_id: userId, ...input }, { onConflict: "user_id" });

  if (error) return { error: error.message };
  revalidatePath("/notifications");
  return { ok: true };
}

// ---- Feed ------------------------------------------------------------------

export async function listNotifications(): Promise<AppNotification[]> {
  const { supabase, userId } = await uid();
  if (!userId) return [];
  const { data } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);
  return (data as AppNotification[] | null) ?? [];
}

export async function unreadCount(): Promise<number> {
  const { supabase, userId } = await uid();
  if (!userId) return 0;
  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("is_read", false);
  return count ?? 0;
}

export async function markRead(id: string) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", id)
    .eq("user_id", userId);
  if (error) return { error: error.message };
  revalidatePath("/notifications");
  return { ok: true };
}

export async function markAllRead() {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", userId)
    .eq("is_read", false);
  if (error) return { error: error.message };
  revalidatePath("/notifications");
  return { ok: true };
}

export async function deleteNotification(id: string) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };
  const { error } = await supabase
    .from("notifications")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  if (error) return { error: error.message };
  revalidatePath("/notifications");
  return { ok: true };
}

export async function clearAllNotifications() {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };
  const { error } = await supabase
    .from("notifications")
    .delete()
    .eq("user_id", userId);
  if (error) return { error: error.message };
  revalidatePath("/notifications");
  return { ok: true };
}

// ---- Reminder generation ---------------------------------------------------

/** Is "now" (local HH:MM) inside the quiet window? Handles overnight ranges. */
function inQuietHours(
  start: string | null,
  end: string | null,
  nowHHMM: string
): boolean {
  if (!start || !end) return false;
  const s = start.slice(0, 5);
  const e = end.slice(0, 5);
  if (s <= e) return nowHHMM >= s && nowHHMM < e; // same-day window
  return nowHHMM >= s || nowHHMM < e; // overnight window (e.g. 22:00–07:00)
}

/**
 * Scan the user's data and create any due reminder notifications. Designed to
 * be called on app load (and could be driven by a cron/edge function later).
 * Dedupes by a deterministic body per day so the same reminder isn't repeated.
 */
export async function generateReminders(
  nowISO?: string
): Promise<{ created: number }> {
  const { supabase, userId } = await uid();
  if (!userId) return { created: 0 };

  const settings = await getNotificationSettings();
  if (!settings) return { created: 0 };

  const now = nowISO ? new Date(nowISO) : new Date();
  const nowHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;
  const today = now.toISOString().slice(0, 10);

  if (inQuietHours(settings.quiet_start, settings.quiet_end, nowHHMM)) {
    return { created: 0 };
  }

  // Pull today's already-created notifications to dedupe.
  const { data: existing } = await supabase
    .from("notifications")
    .select("title, type, created_at")
    .eq("user_id", userId)
    .gte("created_at", `${today}T00:00:00`);
  const seen = new Set(
    (existing ?? []).map(
      (n) => `${(n as { type: string }).type}:${(n as { title: string }).title}`
    )
  );

  const toInsert: {
    user_id: string;
    type: NotificationType;
    title: string;
    body: string | null;
    link: string | null;
  }[] = [];

  const push = (
    type: NotificationType,
    title: string,
    body: string,
    link: string
  ) => {
    if (seen.has(`${type}:${title}`)) return;
    toInsert.push({ user_id: userId, type, title, body, link });
    seen.add(`${type}:${title}`);
  };

  // Goal deadlines today or overdue.
  if (settings.goal_reminders) {
    const { data: goals } = await supabase
      .from("goals")
      .select("title, deadline")
      .eq("user_id", userId)
      .eq("status", "active")
      .not("deadline", "is", null)
      .lte("deadline", today);
    for (const g of (goals ?? []) as { title: string; deadline: string }[]) {
      const overdue = g.deadline < today;
      push(
        "goal",
        overdue ? `"${g.title}" is past its deadline` : `"${g.title}" is due today`,
        overdue ? "A gentle nudge — it's still waiting for you." : "Today's the day.",
        "/goals"
      );
    }
  }

  // Habits not yet done today.
  if (settings.habit_reminders) {
    const weekday = now.getDay();
    const { data: habits } = await supabase
      .from("habits")
      .select("id, name, frequency, target_days")
      .eq("user_id", userId)
      .eq("is_archived", false);
    const { data: logs } = await supabase
      .from("habit_logs")
      .select("habit_id")
      .eq("user_id", userId)
      .eq("log_date", today);
    const doneIds = new Set(
      (logs ?? []).map((l) => (l as { habit_id: string }).habit_id)
    );
    for (const h of (habits ?? []) as {
      id: string;
      name: string;
      frequency: string;
      target_days: number[];
    }[]) {
      const scheduled =
        h.frequency === "daily" || (h.target_days ?? []).includes(weekday);
      if (scheduled && !doneIds.has(h.id)) {
        push("habit", `Time for "${h.name}"`, "A small step keeps the streak alive.", "/habits");
      }
    }
  }

  // Events with reminders coming up within the hour.
  if (settings.event_reminders) {
    const soon = new Date(now.getTime() + 60 * 60 * 1000).toISOString();
    const { data: events } = await supabase
      .from("calendar_events")
      .select("title, starts_at, reminder_minutes")
      .eq("user_id", userId)
      .not("reminder_minutes", "is", null)
      .gte("starts_at", now.toISOString())
      .lte("starts_at", soon);
    for (const e of (events ?? []) as {
      title: string;
      starts_at: string;
    }[]) {
      push("event", `Coming up: "${e.title}"`, "On your calendar soon.", "/calendar");
    }
  }

  // Water: behind pace for the day.
  if (settings.water_reminders) {
    const { data: ws } = await supabase
      .from("water_settings")
      .select("daily_goal_ml")
      .eq("user_id", userId)
      .single();
    const goal = (ws as { daily_goal_ml: number } | null)?.daily_goal_ml ?? 2000;
    const { data: wlogs } = await supabase
      .from("water_logs")
      .select("amount_ml")
      .eq("user_id", userId)
      .eq("log_date", today);
    const total = (wlogs ?? []).reduce(
      (a, l) => a + (l as { amount_ml: number }).amount_ml,
      0
    );
    // Expected intake proportional to hours elapsed (waking hours 8–22).
    const hour = now.getHours();
    if (hour >= 10 && hour <= 21 && total < goal) {
      const expectedPct = Math.min(1, (hour - 8) / 14);
      if (total < goal * expectedPct * 0.6) {
        push("water", "A little water?", "You're a bit behind today. Take a sip.", "/water");
      }
    }
  }

  if (toInsert.length === 0) return { created: 0 };

  const { error } = await supabase.from("notifications").insert(toInsert);
  if (error) return { created: 0 };

  revalidatePath("/notifications");
  return { created: toInsert.length };
}
