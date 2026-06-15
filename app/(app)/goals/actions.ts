"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { award } from "@/app/(app)/achievements/actions";
import type { Goal, GoalMilestone } from "@/lib/database.types";

async function uid() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, userId: user?.id ?? null };
}

export interface GoalWithMilestones extends Goal {
  goal_milestones: GoalMilestone[];
}

/** Fetch all active/completed goals (not archived) with their milestones. */
export async function listGoals(
  includeArchived = false
): Promise<GoalWithMilestones[]> {
  const { supabase, userId } = await uid();
  if (!userId) return [];

  let query = supabase
    .from("goals")
    .select("*, goal_milestones(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (!includeArchived) query = query.neq("status", "archived");

  const { data } = await query;
  // Sort milestones by position within each goal.
  return (
    (data as GoalWithMilestones[] | null)?.map((g) => ({
      ...g,
      goal_milestones: [...(g.goal_milestones ?? [])].sort(
        (a, b) => a.position - b.position
      ),
    })) ?? []
  );
}

export interface GoalInput {
  title: string;
  description?: string | null;
  category?: string | null;
  priority?: "low" | "medium" | "high";
  progress?: number;
  deadline?: string | null;
  notes?: string | null;
}

export async function createGoal(input: GoalInput) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };
  if (!input.title?.trim()) return { error: "Give your goal a name." };

  const { error } = await supabase.from("goals").insert({
    user_id: userId,
    title: input.title.trim(),
    description: input.description || null,
    category: input.category || null,
    priority: input.priority ?? "medium",
    progress: input.progress ?? 0,
    deadline: input.deadline || null,
    notes: input.notes || null,
  });

  if (error) return { error: error.message };
  await award("first_goal");
  revalidatePath("/goals");
  return { ok: true };
}

export async function updateGoal(id: string, input: Partial<GoalInput>) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const patch: Record<string, unknown> = {};
  if (input.title !== undefined) patch.title = input.title.trim();
  if (input.description !== undefined) patch.description = input.description || null;
  if (input.category !== undefined) patch.category = input.category || null;
  if (input.priority !== undefined) patch.priority = input.priority;
  if (input.progress !== undefined) patch.progress = input.progress;
  if (input.deadline !== undefined) patch.deadline = input.deadline || null;
  if (input.notes !== undefined) patch.notes = input.notes || null;

  const { error } = await supabase
    .from("goals")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/goals");
  return { ok: true };
}

/** Mark complete / reopen. Completing stamps completed_at and sets 100%. */
export async function setGoalStatus(
  id: string,
  status: "active" | "completed" | "archived"
) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const patch: Record<string, unknown> = { status };
  if (status === "completed") {
    patch.completed_at = new Date().toISOString();
    patch.progress = 100;
  }
  if (status === "active") patch.completed_at = null;

  const { error } = await supabase
    .from("goals")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/goals");
  return { ok: true };
}

export async function deleteGoal(id: string) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const { error } = await supabase
    .from("goals")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };

  if (status === "completed") {
    await award("goal_reached");
    // Five reached?
    const { count } = await supabase
      .from("goals")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", "completed");
    if ((count ?? 0) >= 5) await award("goals_5");
  }

  revalidatePath("/goals");
  return { ok: true };
}

export async function addMilestone(goalId: string, title: string) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };
  if (!title.trim()) return { error: "Name the milestone." };

  // Next position = current count.
  const { count } = await supabase
    .from("goal_milestones")
    .select("id", { count: "exact", head: true })
    .eq("goal_id", goalId);

  const { error } = await supabase.from("goal_milestones").insert({
    goal_id: goalId,
    user_id: userId,
    title: title.trim(),
    position: count ?? 0,
  });

  if (error) return { error: error.message };
  revalidatePath("/goals");
  return { ok: true };
}

export async function toggleMilestone(id: string, isDone: boolean) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const { error } = await supabase
    .from("goal_milestones")
    .update({ is_done: isDone })
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/goals");
  return { ok: true };
}

export async function deleteMilestone(id: string) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const { error } = await supabase
    .from("goal_milestones")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/goals");
  return { ok: true };
}

// ---- Cover image -----------------------------------------------------------

/** Upload a goal cover image to the per-user folder and store its path. */
export async function setGoalImage(goalId: string, formData: FormData) {
  const { supabase, userId } = await uid();
  if (!userId) return { error: "Signed out." };

  const file = formData.get("image") as File | null;
  if (!file || file.size === 0) return { error: "No image selected." };

  const ext = file.name.split(".").pop() || "jpg";
  const path = `${userId}/${goalId}-${Date.now()}.${ext}`;

  const { error: upErr } = await supabase.storage
    .from("goal-images")
    .upload(path, file, { upsert: true });
  if (upErr) return { error: upErr.message };

  const { error } = await supabase
    .from("goals")
    .update({ image_path: path })
    .eq("id", goalId)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/goals");
  return { ok: true, path };
}
