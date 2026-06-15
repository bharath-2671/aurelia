"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { CalendarEvent } from "@/lib/database.types";

async function uid() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, userId: user?.id ?? null };
}

/** Events within an ISO date range [from, to). */
export async function listEvents(
  fromISO?: string,
  toISO?: string
): Promise<CalendarEvent[]> {
  const { supabase, userId } = await uid();
  if (!userId) return [];

  let q = supabase
    .from("calendar_events")
    .select("*")
    .eq("user_id", userId)
    .order("starts_at", { ascending: true });

  if (fromISO) q = q.gte("starts_at", fromISO);
  if (toISO) q = q.lt("starts_at", toISO);

  const { data } = await q;
  return (data as CalendarEvent[] | null) ?? [];
}

export interface EventInput {
  title: string;
  description?: string | null;
  category?: string | null;
  color?: string | null;
  starts_at: string; // ISO
  ends_at?: string | null;
  all_day?: boolean;
  recurrence?: "daily" | "weekly" | "monthly" | "yearly" | null;
  reminder_minutes?: number | null;
}

export async function createEvent(input: EventInput) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };
  if (!input.title?.trim()) return { error: "Name your event." };
  if (!input.starts_at) return { error: "Pick a date." };

  const { error } = await supabase.from("calendar_events").insert({
    user_id: userId,
    title: input.title.trim(),
    description: input.description || null,
    category: input.category || null,
    color: input.color || null,
    starts_at: input.starts_at,
    ends_at: input.ends_at || null,
    all_day: input.all_day ?? false,
    recurrence: input.recurrence || null,
    reminder_minutes: input.reminder_minutes ?? null,
  });

  if (error) return { error: error.message };
  revalidatePath("/calendar");
  return { ok: true };
}

export async function updateEvent(id: string, input: Partial<EventInput>) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const patch: Record<string, unknown> = {};
  for (const k of [
    "title",
    "description",
    "category",
    "color",
    "starts_at",
    "ends_at",
    "all_day",
    "recurrence",
    "reminder_minutes",
  ] as const) {
    if (input[k] !== undefined) {
      patch[k] =
        k === "title"
          ? String(input[k]).trim()
          : input[k] === "" 
          ? null
          : input[k];
    }
  }

  const { error } = await supabase
    .from("calendar_events")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/calendar");
  return { ok: true };
}

export async function deleteEvent(id: string) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const { error } = await supabase
    .from("calendar_events")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/calendar");
  return { ok: true };
}
