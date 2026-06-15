"use client";

import { useState, useTransition } from "react";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea, Select } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { createGoal, updateGoal, type GoalWithMilestones } from "./actions";

interface GoalFormProps {
  open: boolean;
  onClose: () => void;
  editing?: GoalWithMilestones | null;
}

export function GoalForm({ open, onClose, editing }: GoalFormProps) {
  const toast = useToast();
  const [pending, start] = useTransition();

  const [title, setTitle] = useState(editing?.title ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [category, setCategory] = useState(editing?.category ?? "");
  const [priority, setPriority] = useState<"low" | "medium" | "high">(
    editing?.priority ?? "medium"
  );
  const [deadline, setDeadline] = useState(editing?.deadline ?? "");
  const [progress, setProgress] = useState(editing?.progress ?? 0);
  const [notes, setNotes] = useState(editing?.notes ?? "");

  const submit = () => {
    start(async () => {
      const payload = {
        title,
        description,
        category,
        priority: priority as "low" | "medium" | "high",
        deadline,
        progress,
        notes,
      };
      const res = editing
        ? await updateGoal(editing.id, payload)
        : await createGoal(payload);
      if (res.error) {
        toast(res.error, "error");
        return;
      }
      toast(editing ? "Goal updated." : "Goal created.", "celebrate");
      onClose();
    });
  };

  return (
    <Sheet open={open} onClose={onClose} title={editing ? "Edit goal" : "New goal"}>
      <div className="space-y-4">
        <Input
          id="g-title"
          label="What are you reaching for?"
          placeholder="Name your goal"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Textarea
          id="g-desc"
          label="Why it matters"
          placeholder="A line for yourself"
          value={description ?? ""}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            id="g-cat"
            label="Category"
            placeholder="e.g. Health"
            value={category ?? ""}
            onChange={(e) => setCategory(e.target.value)}
          />
          <Select
            id="g-pri"
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as "low" | "medium" | "high")}
          >
            <option className="bg-night-800" value="low">Low</option>
            <option className="bg-night-800" value="medium">Medium</option>
            <option className="bg-night-800" value="high">High</option>
          </Select>
        </div>
        <Input
          id="g-deadline"
          type="date"
          label="Deadline"
          value={deadline ?? ""}
          onChange={(e) => setDeadline(e.target.value)}
        />
        <div className="space-y-2">
          <label htmlFor="g-prog" className="block text-caption font-medium text-moon-muted">
            Progress · {progress}%
          </label>
          <input
            id="g-prog"
            type="range"
            min={0}
            max={100}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            className="w-full accent-dawn-300"
          />
        </div>
        <Textarea
          id="g-notes"
          label="Notes"
          placeholder="Anything else"
          value={notes ?? ""}
          onChange={(e) => setNotes(e.target.value)}
        />
        <Button className="w-full" loading={pending} onClick={submit}>
          {editing ? "Save changes" : "Create goal"}
        </Button>
      </div>
    </Sheet>
  );
}
