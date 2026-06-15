"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { signedUrl } from "@/lib/storage";
import { award } from "@/app/(app)/achievements/actions";
import type { JournalEntry } from "@/lib/database.types";

async function uid() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, userId: user?.id ?? null };
}

export interface JournalEntryView extends JournalEntry {
  image_urls: string[];
}

/** List entries, optionally filtered by a search term or a tag. */
export async function listJournal(
  search?: string,
  tag?: string
): Promise<JournalEntryView[]> {
  const { supabase, userId } = await uid();
  if (!userId) return [];

  let q = supabase
    .from("journal_entries")
    .select("*")
    .eq("user_id", userId)
    .order("entry_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (search?.trim()) {
    // Search title and body (case-insensitive).
    const term = `%${search.trim()}%`;
    q = q.or(`title.ilike.${term},body.ilike.${term}`);
  }
  if (tag?.trim()) {
    q = q.contains("tags", [tag.trim()]);
  }

  const { data } = await q;
  const entries = (data as JournalEntry[] | null) ?? [];

  // Resolve signed URLs for any images.
  return Promise.all(
    entries.map(async (e) => ({
      ...e,
      image_urls: (
        await Promise.all(
          (e.image_paths ?? []).map((p) => signedUrl("journal-images", p))
        )
      ).filter((u): u is string => !!u),
    }))
  );
}

/** Distinct tags across all entries (for the filter chips). */
export async function listJournalTags(): Promise<string[]> {
  const { supabase, userId } = await uid();
  if (!userId) return [];
  const { data } = await supabase
    .from("journal_entries")
    .select("tags")
    .eq("user_id", userId);
  const set = new Set<string>();
  for (const row of (data as { tags: string[] }[] | null) ?? []) {
    for (const t of row.tags ?? []) set.add(t);
  }
  return Array.from(set).sort();
}

export interface JournalInput {
  title?: string | null;
  body: string;
  tags?: string[];
  mood?: number | null;
  entry_date?: string;
}

export async function createJournalEntry(input: JournalInput) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };
  if (!input.body?.trim() && !input.title?.trim())
    return { error: "Write something first." };

  const { error } = await supabase.from("journal_entries").insert({
    user_id: userId,
    title: input.title?.trim() || null,
    body: input.body ?? "",
    tags: input.tags ?? [],
    mood: input.mood ?? null,
    entry_date: input.entry_date || new Date().toISOString().slice(0, 10),
  });

  if (error) return { error: error.message };
  await award("first_journal");
  // Ten entries?
  const { count } = await supabase
    .from("journal_entries")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  if ((count ?? 0) >= 10) await award("journal_10");
  revalidatePath("/journal");
  return { ok: true };
}

export async function updateJournalEntry(id: string, input: Partial<JournalInput>) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const patch: Record<string, unknown> = {};
  if (input.title !== undefined) patch.title = input.title?.trim() || null;
  if (input.body !== undefined) patch.body = input.body;
  if (input.tags !== undefined) patch.tags = input.tags;
  if (input.mood !== undefined) patch.mood = input.mood;
  if (input.entry_date !== undefined) patch.entry_date = input.entry_date;

  const { error } = await supabase
    .from("journal_entries")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/journal");
  return { ok: true };
}

export async function deleteJournalEntry(id: string) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  // Best-effort: remove associated images from storage too.
  const { data: entry } = await supabase
    .from("journal_entries")
    .select("image_paths")
    .eq("id", id)
    .eq("user_id", userId)
    .single();
  const paths = (entry as { image_paths: string[] } | null)?.image_paths ?? [];
  if (paths.length) {
    await supabase.storage.from("journal-images").remove(paths);
  }

  const { error } = await supabase
    .from("journal_entries")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/journal");
  return { ok: true };
}

/** Upload an image and append its path to an entry. */
export async function addJournalImage(entryId: string, formData: FormData) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const file = formData.get("image") as File | null;
  if (!file || file.size === 0) return { error: "No image selected." };

  const ext = file.name.split(".").pop() || "jpg";
  const path = `${userId}/${entryId}-${Date.now()}.${ext}`;

  const { error: upErr } = await supabase.storage
    .from("journal-images")
    .upload(path, file, { upsert: true });
  if (upErr) return { error: upErr.message };

  // Append path.
  const { data: entry } = await supabase
    .from("journal_entries")
    .select("image_paths")
    .eq("id", entryId)
    .eq("user_id", userId)
    .single();
  const paths = (entry as { image_paths: string[] } | null)?.image_paths ?? [];

  const { error } = await supabase
    .from("journal_entries")
    .update({ image_paths: [...paths, path] })
    .eq("id", entryId)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/journal");
  return { ok: true };
}
