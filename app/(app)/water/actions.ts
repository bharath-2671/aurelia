"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { award } from "@/app/(app)/achievements/actions";
import type { WaterSettings, WaterLog } from "@/lib/database.types";

async function uid() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, userId: user?.id ?? null };
}

/** Get water settings, creating a default row if none exists yet. */
export async function getWaterSettings(): Promise<WaterSettings | null> {
  const { supabase, userId } = await uid();
  if (!userId) return null;

  const { data } = await supabase
    .from("water_settings")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (data) return data as WaterSettings;

  // Create defaults.
  const { data: created } = await supabase
    .from("water_settings")
    .insert({ user_id: userId })
    .select()
    .single();
  return (created as WaterSettings) ?? null;
}

export async function updateWaterSettings(input: {
  daily_goal_ml?: number;
  glass_size_ml?: number;
}) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const patch: Record<string, unknown> = {};
  if (input.daily_goal_ml !== undefined) patch.daily_goal_ml = input.daily_goal_ml;
  if (input.glass_size_ml !== undefined) patch.glass_size_ml = input.glass_size_ml;

  const { error } = await supabase
    .from("water_settings")
    .upsert({ user_id: userId, ...patch }, { onConflict: "user_id" });

  if (error) return { error: error.message };
  revalidatePath("/water");
  return { ok: true };
}

/** Logs for a given local date (default today). */
export async function listWaterLogs(dateISO?: string): Promise<WaterLog[]> {
  const { supabase, userId } = await uid();
  if (!userId) return [];
  const date = dateISO ?? new Date().toISOString().slice(0, 10);

  const { data } = await supabase
    .from("water_logs")
    .select("*")
    .eq("user_id", userId)
    .eq("log_date", date)
    .order("logged_at", { ascending: false });

  return (data as WaterLog[] | null) ?? [];
}

/** Daily totals over the last `days` days, for the history view. */
export async function waterHistory(
  days = 7
): Promise<{ date: string; total: number }[]> {
  const { supabase, userId } = await uid();
  if (!userId) return [];
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const { data } = await supabase
    .from("water_logs")
    .select("log_date, amount_ml")
    .eq("user_id", userId)
    .gte("log_date", since);

  const totals = new Map<string, number>();
  for (const r of (data as { log_date: string; amount_ml: number }[] | null) ?? []) {
    totals.set(r.log_date, (totals.get(r.log_date) ?? 0) + r.amount_ml);
  }

  // Build a continuous series ending today.
  const out: { date: string; total: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    out.push({ date: key, total: totals.get(key) ?? 0 });
  }
  return out;
}

export async function logWater(amountMl: number) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };
  if (amountMl <= 0) return { error: "Amount must be positive." };

  const { error } = await supabase.from("water_logs").insert({
    user_id: userId,
    amount_ml: amountMl,
    log_date: new Date().toISOString().slice(0, 10),
    logged_at: new Date().toISOString(),
  });

  if (error) return { error: error.message };

  // Reached today's goal?
  const today = new Date().toISOString().slice(0, 10);
  const [{ data: logs }, { data: settings }] = await Promise.all([
    supabase
      .from("water_logs")
      .select("amount_ml")
      .eq("user_id", userId)
      .eq("log_date", today),
    supabase
      .from("water_settings")
      .select("daily_goal_ml")
      .eq("user_id", userId)
      .single(),
  ]);
  const total = (logs ?? []).reduce(
    (a, l) => a + (l as { amount_ml: number }).amount_ml,
    0
  );
  const goal = (settings as { daily_goal_ml: number } | null)?.daily_goal_ml ?? 2000;
  if (total >= goal) await award("hydrated");

  revalidatePath("/water");
  return { ok: true };
}

export async function deleteWaterLog(id: string) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const { error } = await supabase
    .from("water_logs")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/water");
  return { ok: true };
}
