"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Note } from "@/lib/database.types";

async function uid() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, userId: user?.id ?? null };
}

export async function listNotes(): Promise<Note[]> {
  const { supabase, userId } = await uid();
  if (!userId) return [];
  const { data } = await supabase
    .from("notes")
    .select("*")
    .eq("user_id", userId)
    .order("is_pinned", { ascending: false })
    .order("updated_at", { ascending: false });
  return (data as Note[] | null) ?? [];
}

export interface NoteInput {
  title?: string | null;
  body: string;
  category?: string | null;
  color?: string | null;
}

export async function createNote(input: NoteInput) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };
  if (!input.body?.trim() && !input.title?.trim())
    return { error: "Write something first." };

  const { error } = await supabase.from("notes").insert({
    user_id: userId,
    title: input.title?.trim() || null,
    body: input.body ?? "",
    category: input.category || null,
    color: input.color || null,
  });

  if (error) return { error: error.message };
  revalidatePath("/notes");
  return { ok: true };
}

export async function updateNote(id: string, input: Partial<NoteInput>) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const patch: Record<string, unknown> = {};
  if (input.title !== undefined) patch.title = input.title?.trim() || null;
  if (input.body !== undefined) patch.body = input.body;
  if (input.category !== undefined) patch.category = input.category || null;
  if (input.color !== undefined) patch.color = input.color || null;

  const { error } = await supabase
    .from("notes")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/notes");
  return { ok: true };
}

export async function toggleNotePin(id: string, pinned: boolean) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const { error } = await supabase
    .from("notes")
    .update({ is_pinned: pinned })
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/notes");
  return { ok: true };
}

export async function deleteNote(id: string) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const { error } = await supabase
    .from("notes")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/notes");
  return { ok: true };
}
