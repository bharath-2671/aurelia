"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { TimetableEntry } from "@/lib/database.types";

async function uid() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, userId: user?.id ?? null };
}

export async function listTimetable(): Promise<TimetableEntry[]> {
  const { supabase, userId } = await uid();
  if (!userId) return [];
  const { data } = await supabase
    .from("timetable_entries")
    .select("*")
    .eq("user_id", userId)
    .order("day_of_week", { ascending: true })
    .order("start_time", { ascending: true });
  return (data as TimetableEntry[] | null) ?? [];
}

export interface TimetableInput {
  title: string;
  category?: string | null;
  color?: string | null;
  day_of_week: number;
  start_time: string; // "HH:MM"
  end_time: string;
  location?: string | null;
  notes?: string | null;
}

export async function createTimetableEntry(input: TimetableInput) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };
  if (!input.title?.trim()) return { error: "Name this block." };
  if (input.end_time <= input.start_time)
    return { error: "End time must be after the start." };

  const { error } = await supabase.from("timetable_entries").insert({
    user_id: userId,
    title: input.title.trim(),
    category: input.category || null,
    color: input.color || null,
    day_of_week: input.day_of_week,
    start_time: input.start_time,
    end_time: input.end_time,
    location: input.location || null,
    notes: input.notes || null,
  });

  if (error) return { error: error.message };
  revalidatePath("/timetable");
  return { ok: true };
}

export async function updateTimetableEntry(
  id: string,
  input: Partial<TimetableInput>
) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  if (
    input.start_time !== undefined &&
    input.end_time !== undefined &&
    input.end_time <= input.start_time
  ) {
    return { error: "End time must be after the start." };
  }

  const patch: Record<string, unknown> = {};
  if (input.title !== undefined) patch.title = input.title.trim();
  if (input.category !== undefined) patch.category = input.category || null;
  if (input.color !== undefined) patch.color = input.color || null;
  if (input.day_of_week !== undefined) patch.day_of_week = input.day_of_week;
  if (input.start_time !== undefined) patch.start_time = input.start_time;
  if (input.end_time !== undefined) patch.end_time = input.end_time;
  if (input.location !== undefined) patch.location = input.location || null;
  if (input.notes !== undefined) patch.notes = input.notes || null;

  const { error } = await supabase
    .from("timetable_entries")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/timetable");
  return { ok: true };
}

/** Move a block to a new day/time — used by drag-and-drop. */
export async function moveTimetableEntry(
  id: string,
  day_of_week: number,
  start_time: string,
  end_time: string
) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const { error } = await supabase
    .from("timetable_entries")
    .update({ day_of_week, start_time, end_time })
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/timetable");
  return { ok: true };
}

export async function deleteTimetableEntry(id: string) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const { error } = await supabase
    .from("timetable_entries")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/timetable");
  return { ok: true };
}
