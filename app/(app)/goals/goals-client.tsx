"use client";

import { useState } from "react";
import { Target } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { FloatingActionButton, PageHeader } from "@/components/ui/primitives";
import { GoalForm } from "./goal-form";
import { GoalCard } from "./goal-card";
import type { GoalWithMilestones } from "./actions";

export function GoalsClient({ goals }: { goals: GoalWithMilestones[] }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<GoalWithMilestones | null>(null);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (g: GoalWithMilestones) => {
    setEditing(g);
    setFormOpen(true);
  };

  const active = goals.filter((g) => g.status !== "completed");
  const done = goals.filter((g) => g.status === "completed");

  return (
    <>
      <PageHeader
        title="Goals"
        subtitle={
          goals.length
            ? `${active.length} in motion${done.length ? ` · ${done.length} reached` : ""}`
            : "Your dreams, made real"
        }
      />

      {goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No goals yet"
          description="Let's create your first dream. Every big thing starts as a small intention."
          action={<Button onClick={openNew}>Create your first goal</Button>}
        />
      ) : (
        <div className="space-y-3">
          {active.map((g) => (
            <GoalCard key={g.id} goal={g} onEdit={openEdit} />
          ))}

          {done.length > 0 && (
            <>
              <p className="px-1 pt-4 text-caption uppercase tracking-widest text-moon-faint">
                Reached
              </p>
              {done.map((g) => (
                <GoalCard key={g.id} goal={g} onEdit={openEdit} />
              ))}
            </>
          )}
        </div>
      )}

      <FloatingActionButton onClick={openNew} label="New goal" />
      <GoalForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editing={editing}
      />
    </>
  );
}
