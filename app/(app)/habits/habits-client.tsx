"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { FloatingActionButton, PageHeader } from "@/components/ui/primitives";
import { HabitForm } from "./habit-form";
import { HabitCard } from "./habit-card";
import type { HabitWithLogs } from "./actions";

export function HabitsClient({ habits }: { habits: HabitWithLogs[] }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<HabitWithLogs | null>(null);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (h: HabitWithLogs) => {
    setEditing(h);
    setFormOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Habits"
        subtitle={habits.length ? "Small things, every day" : "Your daily rhythms"}
      />

      {habits.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No habits yet"
          description="Begin one small ritual. The tiniest daily act becomes who you are."
          action={<Button onClick={openNew}>Start a habit</Button>}
        />
      ) : (
        <div className="space-y-3">
          {habits.map((h) => (
            <HabitCard key={h.id} habit={h} onEdit={openEdit} />
          ))}
        </div>
      )}

      <FloatingActionButton onClick={openNew} label="New habit" />
      <HabitForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editing={editing}
      />
    </>
  );
}
