"use client";

import { useMemo, useState, useTransition } from "react";
import { Check, Flame, MoreHorizontal, Pencil, Archive, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import {
  currentStreak,
  successRate,
  isScheduledOn,
} from "@/lib/habit-analytics";
import {
  type HabitWithLogs,
  toggleHabitDay,
  deleteHabit,
  archiveHabit,
} from "./actions";

const WEEKDAY = ["S", "M", "T", "W", "T", "F", "S"];

/** Local date string "YYYY-MM-DD" (her timezone, not the server's). */
function localKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function HabitCard({
  habit,
  onEdit,
}: {
  habit: HabitWithLogs;
  onEdit: (h: HabitWithLogs) => void;
}) {
  const toast = useToast();
  const [, start] = useTransition();
  const [menu, setMenu] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);

  const completed = useMemo(
    () => new Set((habit.habit_logs ?? []).map((l) => l.log_date)),
    [habit.habit_logs]
  );
  const today = localKey(new Date());
  const doneToday = completed.has(today);
  const streak = currentStreak(habit, completed, today);
  const rate = successRate(habit, completed, today, 30);
  const color = habit.color ?? "#B98AD9";

  // Last 7 days, oldest → newest.
  const week = useMemo(() => {
    const out: { key: string; weekday: number; done: boolean; scheduled: boolean }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = localKey(d);
      out.push({
        key,
        weekday: d.getDay(),
        done: completed.has(key),
        scheduled: isScheduledOn(habit, d.getDay()),
      });
    }
    return out;
  }, [completed, habit]);

  const toggle = () =>
    start(async () => {
      const res = await toggleHabitDay(habit.id, today, !doneToday);
      if (res.error) toast(res.error, "error");
      else if (!doneToday) toast(`${habit.emoji ?? "✨"} ${streak + 1} day streak`, "celebrate");
    });

  const act = (fn: () => Promise<{ error?: string }>, msg?: string) =>
    start(async () => {
      const res = await fn();
      if (res.error) toast(res.error, "error");
      else if (msg) toast(msg);
      setMenu(false);
    });

  return (
    <>
      <Card accent={color} className="relative">
        <div className="flex items-center gap-4">
          <button
            onClick={toggle}
            aria-label={doneToday ? "Mark not done today" : "Mark done today"}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-2xl transition-all active:scale-90"
            style={{
              background: doneToday ? color : "rgba(255,255,255,0.06)",
              boxShadow: doneToday ? `0 0 20px ${color}66` : "none",
            }}
          >
            {doneToday ? (
              <Check size={22} strokeWidth={3} className="text-night-900" />
            ) : (
              <span className="opacity-80">{habit.emoji ?? "✨"}</span>
            )}
          </button>

          <div className="min-w-0 flex-1">
            <p className="text-title text-moon">{habit.name}</p>
            <div className="mt-1 flex items-center gap-3 text-caption text-moon-muted">
              <span className="inline-flex items-center gap-1">
                <Flame size={13} className="text-dawn-200" />
                {streak} day{streak === 1 ? "" : "s"}
              </span>
              {rate !== null && <span>{rate}% this month</span>}
            </div>
          </div>

          <button
            onClick={() => setMenu((v) => !v)}
            aria-label="Habit options"
            className="text-moon-muted hover:text-moon"
          >
            <MoreHorizontal size={18} />
          </button>
        </div>

        {/* 7-day mini view */}
        <div className="mt-4 flex justify-between border-t border-white/10 pt-3">
          {week.map((d, i) => (
            <div key={d.key} className="flex flex-col items-center gap-1.5">
              <span className="text-[0.6rem] text-moon-faint">{WEEKDAY[d.weekday]}</span>
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[0.6rem] ${
                  d.done
                    ? "text-night-900"
                    : d.scheduled
                    ? "border border-white/20 text-transparent"
                    : "text-transparent"
                }`}
                style={{ background: d.done ? color : "transparent" }}
              >
                {d.done ? <Check size={11} strokeWidth={3} /> : "·"}
              </span>
            </div>
          ))}
        </div>

        {menu && (
          <div className="absolute right-4 top-12 z-10 w-40 overflow-hidden rounded-glass border border-white/15 bg-night-800/95 backdrop-blur">
            <button
              onClick={() => {
                onEdit(habit);
                setMenu(false);
              }}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-caption text-moon hover:bg-white/10"
            >
              <Pencil size={14} /> Edit
            </button>
            <button
              onClick={() => act(() => archiveHabit(habit.id), "Archived.")}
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
      </Card>

      <ConfirmDialog
        open={confirmDel}
        title="Delete this habit?"
        description="This habit and its history will be removed from your sky. This can't be undone."
        onCancel={() => setConfirmDel(false)}
        onConfirm={() => act(() => deleteHabit(habit.id), "Habit deleted.")}
      />
    </>
  );
}
