"use client";

import { useState, useTransition } from "react";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { createHabit, updateHabit, type HabitWithLogs } from "./actions";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const COLORS = ["#F3A6C0", "#B98AD9", "#7C5BC9", "#5FE3C8", "#FFC9A3"];
const EMOJIS = ["✨", "📚", "💧", "🏃‍♀️", "🧘‍♀️", "🌙", "🎨", "💪", "🌸", "☕"];

export function HabitForm({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing?: HabitWithLogs | null;
}) {
  const toast = useToast();
  const [pending, start] = useTransition();

  const [name, setName] = useState(editing?.name ?? "");
  const [emoji, setEmoji] = useState(editing?.emoji ?? "✨");
  const [color, setColor] = useState(editing?.color ?? COLORS[1]);
  const [frequency, setFrequency] = useState<"daily" | "weekly">(
    editing?.frequency === "weekly" ? "weekly" : "daily"
  );
  const [days, setDays] = useState<number[]>(
    editing?.target_days ?? [0, 1, 2, 3, 4, 5, 6]
  );

  const toggleDay = (d: number) =>
    setDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()
    );

  const submit = () => {
    start(async () => {
      const payload = {
        name,
        emoji,
        color,
        frequency,
        target_days: frequency === "daily" ? [0, 1, 2, 3, 4, 5, 6] : days,
      };
      const res = editing
        ? await updateHabit(editing.id, payload)
        : await createHabit(payload);
      if (res.error) return toast(res.error, "error");
      toast(editing ? "Habit updated." : "Habit created.", "celebrate");
      onClose();
    });
  };

  return (
    <Sheet open={open} onClose={onClose} title={editing ? "Edit habit" : "New habit"}>
      <div className="space-y-5">
        <div className="flex items-end gap-3">
          <div className="space-y-2">
            <label className="block text-caption font-medium text-moon-muted">Icon</label>
            <div className="flex h-12 w-12 items-center justify-center rounded-glass border border-white/15 bg-white/5 text-2xl">
              {emoji}
            </div>
          </div>
          <Input
            id="h-name"
            label="What's the habit?"
            placeholder="e.g. Read before bed"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {EMOJIS.map((e) => (
            <button
              key={e}
              onClick={() => setEmoji(e)}
              className={`flex h-9 w-9 items-center justify-center rounded-pill text-lg transition-all ${
                emoji === e ? "bg-white/20 scale-110" : "bg-white/5 hover:bg-white/10"
              }`}
            >
              {e}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          <label className="block text-caption font-medium text-moon-muted">Color</label>
          <div className="flex gap-3">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                aria-label={`Color ${c}`}
                className={`h-8 w-8 rounded-full transition-all ${
                  color === c ? "ring-2 ring-white ring-offset-2 ring-offset-night-800" : ""
                }`}
                style={{ background: c }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-caption font-medium text-moon-muted">How often?</label>
          <div className="flex gap-2">
            {(["daily", "weekly"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFrequency(f)}
                className={`flex-1 rounded-pill py-2.5 text-caption capitalize transition-all ${
                  frequency === f
                    ? "bg-gradient-to-r from-dawn-400 to-dawn-300 text-night-900"
                    : "bg-white/5 text-moon-muted hover:bg-white/10"
                }`}
              >
                {f === "daily" ? "Every day" : "Certain days"}
              </button>
            ))}
          </div>
        </div>

        {frequency === "weekly" && (
          <div className="flex justify-between">
            {WEEKDAYS.map((label, i) => (
              <button
                key={i}
                onClick={() => toggleDay(i)}
                className={`flex h-10 w-10 items-center justify-center rounded-full text-caption transition-all ${
                  days.includes(i)
                    ? "bg-dawn-300/30 text-moon"
                    : "bg-white/5 text-moon-faint hover:bg-white/10"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <Button className="w-full" loading={pending} onClick={submit}>
          {editing ? "Save changes" : "Create habit"}
        </Button>
      </div>
    </Sheet>
  );
}
