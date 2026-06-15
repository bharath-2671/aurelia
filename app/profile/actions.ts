"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/database.types";

/** Returns the signed-in user's profile, or null if not signed in. */
export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return data as Profile | null;
}

export interface ProfileResult {
  error?: string;
  ok?: boolean;
}

/** Update the greeting name and optional sky override. */
export async function updateProfile(
  _prev: ProfileResult,
  formData: FormData
): Promise<ProfileResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You're signed out." };

  const greeting_name = String(formData.get("greeting_name") ?? "").trim() || null;
  const skyRaw = String(formData.get("sky_override") ?? "");
  const sky_override =
    skyRaw === "" || skyRaw === "auto" ? null : skyRaw;

  const { error } = await supabase
    .from("profiles")
    .update({ greeting_name, sky_override })
    .eq("id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  return { ok: true };
}
