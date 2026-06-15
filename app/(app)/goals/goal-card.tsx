"use client";

import { useState, useTransition } from "react";
import { format, isPast, parseISO } from "date-fns";
import {
  MoreHorizontal,
  Check,
  Pencil,
  Archive,
  Trash2,
  Plus,
  Flag,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge, ProgressRing } from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { SuccessBurst } from "@/components/ui/success-burst";
import {
  type GoalWithMilestones,
  setGoalStatus,
  deleteGoal,
  addMilestone,
  toggleMilestone,
  deleteMilestone,
} from "./actions";

const priorityTone: Record<string, "high" | "medium" | "low"> = {
  high: "high",
  medium: "medium",
  low: "low",
};

const accentFor: Record<string, string> = {
  high: "#F3A6C0",
  medium: "#B98AD9",
  low: "#7C5BC9",
};

export function GoalCard({
  goal,
  onEdit,
}: {
  goal: GoalWithMilestones;
  onEdit: (g: GoalWithMilestones) => void;
}) {
  const toast = useToast();
  const [, start] = useTransition();
  const [menu, setMenu] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [newMilestone, setNewMilestone] = useState("");
  const [burst, setBurst] = useState(false);

  const milestones = goal.goal_milestones ?? [];
  const doneCount = milestones.filter((m) => m.is_done).length;
  const completed = goal.status === "completed";

  const overdue =
    goal.deadline && !completed && isPast(parseISO(goal.deadline));

  const act = (fn: () => Promise<{ error?: string; ok?: boolean }>, msg?: string) =>
    start(async () => {
      const res = await fn();
      if (res.error) toast(res.error, "error");
      else if (msg) toast(msg);
      setMenu(false);
    });

  const complete = () =>
    start(async () => {
      const res = await setGoalStatus(goal.id, completed ? "active" : "completed");
      if (res.error) return toast(res.error, "error");
      if (!completed) {
        setBurst(true);
        setTimeout(() => setBurst(false), 1500);
        toast("Goal complete. Beautifully done.", "celebrate");
      } else {
        toast("Reopened.");
      }
    });

  return (
    <>
      <Card accent={accentFor[goal.priority]} className="relative">
        <div className="flex items-start gap-4">
          <button
            onClick={complete}
            aria-label={completed ? "Reopen goal" : "Mark complete"}
            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all ${
              completed
                ? "border-aurora bg-aurora text-night-900"
                : "border-white/30 text-transparent hover:border-aurora"
            }`}
          >
            <Check size={15} strokeWidth={3} />
          </button>

          <div className="min-w-0 flex-1">
            <p
              className={`text-title text-moon ${
                completed ? "line-through opacity-60" : ""
              }`}
            >
              {goal.title}
            </p>
            {goal.description && (
              <p className="mt-1 text-caption text-moon-muted line-clamp-2">
                {goal.description}
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge tone={priorityTone[goal.priority]}>
                <Flag size={11} /> {goal.priority}
              </Badge>
              {goal.category && <Badge tone="accent">{goal.category}</Badge>}
              {goal.deadline && (
                <Badge tone={overdue ? "high" : "neutral"}>
                  {overdue ? "Overdue · " : ""}
                  {format(parseISO(goal.deadline), "MMM d")}
                </Badge>
              )}
              {milestones.length > 0 && (
                <button
                  onClick={() => setExpanded((v) => !v)}
                  className="text-[0.7rem] text-moon-muted underline-offset-2 hover:underline"
                >
                  {doneCount}/{milestones.length} milestones
                </button>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-2">
            <button
              onClick={() => setMenu((v) => !v)}
              aria-label="Goal options"
              className="text-moon-muted hover:text-moon"
            >
              <MoreHorizontal size={18} />
            </button>
            <ProgressRing value={goal.progress} size={44} stroke={4}>
              {goal.progress}%
            </ProgressRing>
          </div>
        </div>

        {/* Action menu */}
        {menu && (
          <div className="absolute right-4 top-12 z-10 w-40 overflow-hidden rounded-glass border border-white/15 bg-night-800/95 backdrop-blur">
            <button
              onClick={() => {
                onEdit(goal);
                setMenu(false);
              }}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-caption text-moon hover:bg-white/10"
            >
              <Pencil size={14} /> Edit
            </button>
            <button
              onClick={() => act(() => setGoalStatus(goal.id, "archived"), "Archived.")}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-caption text-moon hover:bg-white/10"
            >
              <Archive size={14} /> Archive
            </button>
            <button
              onClick={() => {
                setConfirmDel(true);
                setMenu(false);
              }}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-caption text-dawn-300 hover:bg-white/10"
            >
              <Trash2 size={14} /> Delete
            </button>
          </div>
        )}

        {/* Milestones */}
        {expanded && (
          <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
            {milestones.map((m) => (
              <div key={m.id} className="flex items-center gap-2">
                <button
                  onClick={() => act(() => toggleMilestone(m.id, !m.is_done))}
                  className={`flex h-5 w-5 items-center justify-center rounded-md border transition-all ${
                    m.is_done
                      ? "border-aurora bg-aurora/80 text-night-900"
                      : "border-white/25 text-transparent"
                  }`}
                >
                  <Check size={12} strokeWidth={3} />
                </button>
                <span
                  className={`flex-1 text-caption ${
                    m.is_done ? "text-moon-faint line-through" : "text-moon"
                  }`}
                >
                  {m.title}
                </span>
                <button
                  onClick={() => act(() => deleteMilestone(m.id))}
                  className="text-moon-faint hover:text-dawn-300"
                  aria-label="Remove milestone"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
            <div className="flex items-center gap-2 pt-1">
              <Plus size={14} className="text-moon-faint" />
              <input
                value={newMilestone}
                onChange={(e) => setNewMilestone(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newMilestone.trim()) {
                    act(() => addMilestone(goal.id, newMilestone));
                    setNewMilestone("");
                  }
                }}
                placeholder="Add a milestone"
                className="flex-1 bg-transparent text-caption text-moon placeholder:text-moon-faint focus:outline-none"
              />
            </div>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={confirmDel}
        title="Delete this goal?"
        description="This goal and its milestones will be removed from your sky. This can't be undone."
        onCancel={() => setConfirmDel(false)}
        onConfirm={() =>
          act(() => deleteGoal(goal.id), "Goal deleted.")
        }
      />

      <SuccessBurst show={burst} />
    </>
  );
}
