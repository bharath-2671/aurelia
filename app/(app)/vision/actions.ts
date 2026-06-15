"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { signedUrl } from "@/lib/storage";
import { award } from "@/app/(app)/achievements/actions";
import type { VisionBoardItem } from "@/lib/database.types";

async function uid() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, userId: user?.id ?? null };
}

export interface VisionItemView extends VisionBoardItem {
  image_url: string | null;
}

export async function listVision(): Promise<VisionItemView[]> {
  const { supabase, userId } = await uid();
  if (!userId) return [];

  const { data } = await supabase
    .from("vision_board_items")
    .select("*")
    .eq("user_id", userId)
    .order("position", { ascending: true })
    .order("created_at", { ascending: false });

  const items = (data as VisionBoardItem[] | null) ?? [];
  return Promise.all(
    items.map(async (it) => ({
      ...it,
      image_url: await signedUrl("vision-images", it.image_path),
    }))
  );
}

export async function listCollections(): Promise<string[]> {
  const { supabase, userId } = await uid();
  if (!userId) return [];
  const { data } = await supabase
    .from("vision_board_items")
    .select("collection")
    .eq("user_id", userId);
  const set = new Set<string>();
  for (const r of (data as { collection: string | null }[] | null) ?? []) {
    if (r.collection) set.add(r.collection);
  }
  return Array.from(set).sort();
}

export interface VisionInput {
  title: string;
  description?: string | null;
  collection?: string | null;
}

/** Create an item, optionally with an image in the same call. */
export async function createVisionItem(input: VisionInput, formData?: FormData) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };
  if (!input.title?.trim()) return { error: "Name this dream." };

  let image_path: string | null = null;
  const file = formData?.get("image") as File | null;
  if (file && file.size > 0) {
    const ext = file.name.split(".").pop() || "jpg";
    const path = `${userId}/${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("vision-images")
      .upload(path, file, { upsert: true });
    if (upErr) return { error: upErr.message };
    image_path = path;
  }

  const { error } = await supabase.from("vision_board_items").insert({
    user_id: userId,
    title: input.title.trim(),
    description: input.description || null,
    collection: input.collection || null,
    image_path,
  });

  if (error) return { error: error.message };
  await award("first_vision");
  revalidatePath("/vision");
  return { ok: true };
}

export async function updateVisionItem(id: string, input: Partial<VisionInput>) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const patch: Record<string, unknown> = {};
  if (input.title !== undefined) patch.title = input.title.trim();
  if (input.description !== undefined) patch.description = input.description || null;
  if (input.collection !== undefined) patch.collection = input.collection || null;

  const { error } = await supabase
    .from("vision_board_items")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/vision");
  return { ok: true };
}

/** Replace (or add) an item's image. */
export async function setVisionImage(id: string, formData: FormData) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const file = formData.get("image") as File | null;
  if (!file || file.size === 0) return { error: "No image selected." };

  const ext = file.name.split(".").pop() || "jpg";
  const path = `${userId}/${id}-${Date.now()}.${ext}`;
  const { error: upErr } = await supabase.storage
    .from("vision-images")
    .upload(path, file, { upsert: true });
  if (upErr) return { error: upErr.message };

  const { error } = await supabase
    .from("vision_board_items")
    .update({ image_path: path })
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/vision");
  return { ok: true };
}

export async function deleteVisionItem(id: string) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const { data: item } = await supabase
    .from("vision_board_items")
    .select("image_path")
    .eq("id", id)
    .eq("user_id", userId)
    .single();
  const path = (item as { image_path: string | null } | null)?.image_path;
  if (path) await supabase.storage.from("vision-images").remove([path]);

  const { error } = await supabase
    .from("vision_board_items")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/vision");
  return { ok: true };
}
