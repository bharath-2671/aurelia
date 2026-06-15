"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { achievementDef } from "@/lib/achievements";
import type { Achievement } from "@/lib/database.types";

async function uid() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, userId: user?.id ?? null };
}

export async function listAchievements(): Promise<Achievement[]> {
  const { supabase, userId } = await uid();
  if (!userId) return [];
  const { data } = await supabase
    .from("achievements")
    .select("*")
    .eq("user_id", userId)
    .order("earned_at", { ascending: false });
  return (data as Achievement[] | null) ?? [];
}

/**
 * Award an achievement by key. Idempotent: the unique (user_id, key) constraint
 * means re-awarding is a no-op. Returns { awarded: true } only the first time,
 * so callers can choose to celebrate.
 */
export async function award(
  key: string
): Promise<{ awarded: boolean; error?: string }> {
  const { supabase, userId } = await uid();
  if (!userId) return { awarded: false, error: "Signed out." };

  const def = achievementDef(key);
  if (!def) return { awarded: false, error: "Unknown achievement." };

  // Already earned?
  const { data: existing } = await supabase
    .from("achievements")
    .select("id")
    .eq("user_id", userId)
    .eq("key", key)
    .maybeSingle();
  if (existing) return { awarded: false };

  const { error } = await supabase.from("achievements").insert({
    user_id: userId,
    key,
    title: def.title,
    description: def.description,
    icon: def.icon,
  });

  // If a race inserted it first, the unique constraint trips — treat as no-op.
  if (error) {
    if (error.code === "23505") return { awarded: false };
    return { awarded: false, error: error.message };
  }

  // Surface it in the notification feed (respecting the achievement toggle).
  const { data: settings } = await supabase
    .from("notification_settings")
    .select("achievement_alerts")
    .eq("user_id", userId)
    .single();
  if ((settings as { achievement_alerts: boolean } | null)?.achievement_alerts !== false) {
    await supabase.from("notifications").insert({
      user_id: userId,
      type: "achievement",
      title: `${def.icon} ${def.title}`,
      body: def.description,
      link: "/achievements",
    });
  }

  revalidatePath("/achievements");
  return { awarded: true };
}

/** Remove an earned achievement (full CRUD — she controls her own gallery). */
export async function deleteAchievement(id: string) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const { error } = await supabase
    .from("achievements")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/achievements");
  return { ok: true };
}
