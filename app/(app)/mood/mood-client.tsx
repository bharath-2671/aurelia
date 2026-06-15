"use client";

import { useMemo, useState, useTransition } from "react";
import { format, parseISO } from "date-fns";
import { Smile, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { MOODS, moodMeta } from "@/lib/moods";
import {
  summarize,
  weeklyTrend,
  monthlyTrend,
  yearlyTrend,
} from "@/lib/mood-analytics";
import { MoodChart } from "./mood-chart";
import { logMood, deleteMoodLog } from "./actions";
import type { MoodLog } from "@/lib/database.types";

type Range = "week" | "month" | "year";

export function MoodClient({ logs }: { logs: MoodLog[] }) {
  const toast = useToast();
  const [, start] = useTransition();
  const [selected, setSelected] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [range, setRange] = useState<Range>("week");

  const summary = useMemo(() => summarize(logs), [logs]);
  const points = useMemo(() => {
    if (range === "week") return weeklyTrend(logs);
    if (range === "month") return monthlyTrend(logs);
    return yearlyTrend(logs);
  }, [logs, range]);

  const save = () => {
    if (selected == null) return;
    start(async () => {
      const res = await logMood(selected, note);
      if (res.error) return toast(res.error, "error");
      toast("Mood logged.", "celebrate");
      setSelected(null);
      setNote("");
    });
  };

  const remove = (id: string) =>
    start(async () => {
      const res = await deleteMoodLog(id);
      if (res.error) toast(res.error, "error");
    });

  const avgMeta = summary.average ? moodMeta(Math.round(summary.average)) : null;

  return (
    <>
      <PageHeader title="Mood" subtitle="How your days really feel" />

      {/* Quick logger */}
      <Card variant="strong" className="mb-6">
        <p className="mb-3 text-caption text-moon-muted">How are you right now?</p>
        <div className="flex justify-between">
          {MOODS.map((m) => (
            <button
              key={m.value}
              onClick={() => setSelected(selected === m.value ? null : m.value)}
              className={`flex flex-col items-center gap-1 rounded-glass px-2 py-2 transition-all ${
                selected === m.value
                  ? "scale-110 bg-white/15"
                  : "opacity-60 hover:opacity-100"
              }`}
            >
              <span className="text-3xl">{m.emoji}</span>
              <span className="text-[0.6rem] text-moon-faint">{m.label}</span>
            </button>
          ))}
        </div>
        {selected != null && (
          <div className="mt-4 space-y-3 animate-fade-up">
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="A word about why (optional)"
              className="w-full rounded-glass border border-white/15 bg-white/5 px-4 py-2.5 text-caption text-moon placeholder:text-moon-faint focus:border-aurora/60 focus:outline-none"
            />
            <Button className="w-full" onClick={save}>
              Log this moment
            </Button>
          </div>
        )}
      </Card>

      {logs.length === 0 ? (
        <div className="py-8 text-center animate-fade-up">
          <Smile size={32} className="mx-auto mb-3 text-dawn-200" strokeWidth={1.5} />
          <p className="text-body text-moon-muted">
            Log your first mood above. Over time, you&apos;ll see the shape of your days.
          </p>
        </div>
      ) : (
        <>
          {/* Trend */}
          <Card className="mb-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-title text-moon">Your trend</p>
              <div className="flex gap-1 rounded-pill bg-white/5 p-1">
                {(["week", "month", "year"] as Range[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`rounded-pill px-3 py-1 text-[0.7rem] capitalize transition-all ${
                      range === r
                        ? "bg-gradient-to-r from-dawn-400 to-dawn-300 text-night-900"
                        : "text-moon-muted"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <MoodChart points={points} />
            {avgMeta && (
              <p className="mt-3 text-center text-caption text-moon-muted">
                On average, your days feel {avgMeta.emoji} {avgMeta.label.toLowerCase()}
                {" · "}
                {summary.totalLogs} {summary.totalLogs === 1 ? "log" : "logs"}
              </p>
            )}
          </Card>

          {/* Recent logs */}
          <p className="mb-3 text-caption uppercase tracking-widest text-moon-faint">
            Recent
          </p>
          <div className="space-y-2">
            {logs.slice(0, 20).map((l) => {
              const m = moodMeta(l.mood)!;
              return (
                <div
                  key={l.id}
                  className="group flex items-center gap-3 rounded-glass bg-white/5 px-4 py-3"
                >
                  <span className="text-xl">{m.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-caption text-moon">
                      {m.label}
                      {l.note && (
                        <span className="text-moon-faint"> · {l.note}</span>
                      )}
                    </p>
                    <p className="text-[0.7rem] text-moon-faint">
                      {format(parseISO(l.logged_at), "MMM d, h:mm a")}
                    </p>
                  </div>
                  <button
                    onClick={() => remove(l.id)}
                    aria-label="Delete log"
                    className="text-moon-faint opacity-0 transition-opacity hover:text-dawn-300 group-hover:opacity-100"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}
