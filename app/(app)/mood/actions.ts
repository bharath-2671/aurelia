"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { award } from "@/app/(app)/achievements/actions";
import type { MoodLog } from "@/lib/database.types";

async function uid() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, userId: user?.id ?? null };
}

/** All mood logs since a given ISO date (default: last 365 days). */
export async function listMoodLogs(sinceISO?: string): Promise<MoodLog[]> {
  const { supabase, userId } = await uid();
  if (!userId) return [];

  const since =
    sinceISO ??
    new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const { data } = await supabase
    .from("mood_logs")
    .select("*")
    .eq("user_id", userId)
    .gte("log_date", since)
    .order("logged_at", { ascending: false });

  return (data as MoodLog[] | null) ?? [];
}

export async function logMood(mood: number, note?: string | null) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };
  if (mood < 1 || mood > 5) return { error: "Pick a mood." };

  const { error } = await supabase.from("mood_logs").insert({
    user_id: userId,
    mood,
    note: note?.trim() || null,
    logged_at: new Date().toISOString(),
    log_date: new Date().toISOString().slice(0, 10),
  });

  if (error) return { error: error.message };
  await award("first_mood");
  // Seven distinct days logged in the last week?
  const weekAgo = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const { data: recent } = await supabase
    .from("mood_logs")
    .select("log_date")
    .eq("user_id", userId)
    .gte("log_date", weekAgo);
  const distinctDays = new Set(
    (recent ?? []).map((r) => (r as { log_date: string }).log_date)
  );
  if (distinctDays.size >= 7) await award("mood_week");
  revalidatePath("/mood");
  return { ok: true };
}

export async function deleteMoodLog(id: string) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const { error } = await supabase
    .from("mood_logs")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/mood");
  return { ok: true };
}
