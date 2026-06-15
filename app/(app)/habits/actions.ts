"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { award } from "@/app/(app)/achievements/actions";
import { currentStreak } from "@/lib/habit-analytics";
import type { Habit, HabitLog } from "@/lib/database.types";

async function uid() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, userId: user?.id ?? null };
}

export interface HabitWithLogs extends Habit {
  habit_logs: HabitLog[];
}

/** All active habits with their completion logs (for streaks/rates). */
export async function listHabits(): Promise<HabitWithLogs[]> {
  const { supabase, userId } = await uid();
  if (!userId) return [];

  const { data } = await supabase
    .from("habits")
    .select("*, habit_logs(*)")
    .eq("user_id", userId)
    .eq("is_archived", false)
    .order("created_at", { ascending: true });

  return (data as HabitWithLogs[] | null) ?? [];
}

export interface HabitInput {
  name: string;
  emoji?: string | null;
  color?: string | null;
  frequency?: "daily" | "weekly" | "custom";
  target_days?: number[];
  target_count?: number;
}

export async function createHabit(input: HabitInput) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };
  if (!input.name?.trim()) return { error: "Name your habit." };

  const { error } = await supabase.from("habits").insert({
    user_id: userId,
    name: input.name.trim(),
    emoji: input.emoji || null,
    color: input.color || null,
    frequency: input.frequency ?? "daily",
    target_days: input.target_days ?? [0, 1, 2, 3, 4, 5, 6],
    target_count: input.target_count ?? 1,
  });

  if (error) return { error: error.message };
  await award("first_habit");
  revalidatePath("/habits");
  return { ok: true };
}

export async function updateHabit(id: string, input: Partial<HabitInput>) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const patch: Record<string, unknown> = {};
  if (input.name !== undefined) patch.name = input.name.trim();
  if (input.emoji !== undefined) patch.emoji = input.emoji || null;
  if (input.color !== undefined) patch.color = input.color || null;
  if (input.frequency !== undefined) patch.frequency = input.frequency;
  if (input.target_days !== undefined) patch.target_days = input.target_days;
  if (input.target_count !== undefined) patch.target_count = input.target_count;

  const { error } = await supabase
    .from("habits")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/habits");
  return { ok: true };
}

export async function deleteHabit(id: string) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const { error } = await supabase
    .from("habits")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/habits");
  return { ok: true };
}

export async function archiveHabit(id: string) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const { error } = await supabase
    .from("habits")
    .update({ is_archived: true })
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/habits");
  return { ok: true };
}

/**
 * Toggle a habit's completion for a given local date. Inserting a log marks it
 * done; deleting un-marks it. The unique (habit_id, log_date) constraint keeps
 * it idempotent.
 */
export async function toggleHabitDay(
  habitId: string,
  logDate: string,
  done: boolean
) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  if (done) {
    const { error } = await supabase
      .from("habit_logs")
      .upsert(
        { habit_id: habitId, user_id: userId, log_date: logDate, count: 1 },
        { onConflict: "habit_id,log_date" }
      );
    if (error) return { error: error.message };

    // Recompute streak and award milestones.
    const { data: habit } = await supabase
      .from("habits")
      .select("*")
      .eq("id", habitId)
      .single();
    const { data: logs } = await supabase
      .from("habit_logs")
      .select("log_date")
      .eq("habit_id", habitId);
    if (habit) {
      const dates = new Set((logs ?? []).map((l) => (l as { log_date: string }).log_date));
      const streak = currentStreak(habit as Habit, dates, logDate);
      if (streak >= 30) await award("streak_30");
      else if (streak >= 7) await award("streak_7");
    }
  } else {
    const { error } = await supabase
      .from("habit_logs")
      .delete()
      .eq("habit_id", habitId)
      .eq("log_date", logDate)
      .eq("user_id", userId);
    if (error) return { error: error.message };
  }

  revalidatePath("/habits");
  return { ok: true };
}
