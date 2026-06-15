"use client";

import { useState, useTransition } from "react";
import { format, parseISO } from "date-fns";
import { Droplets, Plus, Trash2, Settings2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import {
  logWater,
  deleteWaterLog,
  updateWaterSettings,
} from "./actions";
import type { WaterSettings, WaterLog } from "@/lib/database.types";

export function WaterClient({
  settings,
  todayLogs,
  history,
}: {
  settings: WaterSettings;
  todayLogs: WaterLog[];
  history: { date: string; total: number }[];
}) {
  const toast = useToast();
  const [, start] = useTransition();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [goal, setGoal] = useState(settings.daily_goal_ml);
  const [glass, setGlass] = useState(settings.glass_size_ml);

  const total = todayLogs.reduce((a, l) => a + l.amount_ml, 0);
  const pct = Math.min(100, Math.round((total / settings.daily_goal_ml) * 100));
  const reached = total >= settings.daily_goal_ml;

  const add = (amount: number) =>
    start(async () => {
      const res = await logWater(amount);
      if (res.error) return toast(res.error, "error");
      const newTotal = total + amount;
      if (newTotal >= settings.daily_goal_ml && total < settings.daily_goal_ml) {
        toast("Goal reached. Beautifully hydrated 💧", "celebrate");
      }
    });

  const remove = (id: string) =>
    start(async () => {
      const res = await deleteWaterLog(id);
      if (res.error) toast(res.error, "error");
    });

  const saveSettings = () =>
    start(async () => {
      const res = await updateWaterSettings({
        daily_goal_ml: goal,
        glass_size_ml: glass,
      });
      if (res.error) return toast(res.error, "error");
      toast("Saved.");
      setSettingsOpen(false);
    });

  const maxHist = Math.max(settings.daily_goal_ml, ...history.map((h) => h.total), 1);

  return (
    <>
      <PageHeader
        title="Water"
        action={
          <button
            onClick={() => setSettingsOpen(true)}
            aria-label="Water settings"
            className="rounded-pill p-2 text-moon-muted hover:bg-white/10 hover:text-moon"
          >
            <Settings2 size={18} />
          </button>
        }
      />

      {/* Hydration ring */}
      <Card variant="strong" className="mb-6 flex flex-col items-center py-8">
        <div className="relative">
          <svg width={180} height={180} className="-rotate-90">
            <circle cx={90} cy={90} r={80} stroke="rgba(255,255,255,0.1)" strokeWidth={12} fill="none" />
            <circle
              cx={90}
              cy={90}
              r={80}
              stroke="url(#waterGrad)"
              strokeWidth={12}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={2 * Math.PI * 80}
              strokeDashoffset={2 * Math.PI * 80 * (1 - pct / 100)}
              style={{ transition: "stroke-dashoffset 0.7s cubic-bezier(0.22,1,0.36,1)" }}
            />
            <defs>
              <linearGradient id="waterGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#5FE3C8" />
                <stop offset="100%" stopColor="#9FF0E0" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Droplets size={20} className="mb-1 text-aurora" />
            <span className="font-display text-display-md text-moon">{pct}%</span>
            <span className="text-caption text-moon-muted">
              {(total / 1000).toFixed(2)}L / {(settings.daily_goal_ml / 1000).toFixed(1)}L
            </span>
          </div>
        </div>
        {reached && (
          <p className="mt-4 text-caption text-aurora">
            You&apos;ve reached your goal today ✨
          </p>
        )}
      </Card>

      {/* Quick add */}
      <div className="mb-6 grid grid-cols-3 gap-3">
        <button
          onClick={() => add(settings.glass_size_ml)}
          className="glass flex flex-col items-center gap-1 py-4 transition-all hover:bg-white/12 active:scale-95"
        >
          <Plus size={18} className="text-aurora" />
          <span className="text-caption text-moon">Glass</span>
          <span className="text-[0.7rem] text-moon-faint">{settings.glass_size_ml}ml</span>
        </button>
        <button
          onClick={() => add(500)}
          className="glass flex flex-col items-center gap-1 py-4 transition-all hover:bg-white/12 active:scale-95"
        >
          <Plus size={18} className="text-aurora" />
          <span className="text-caption text-moon">Bottle</span>
          <span className="text-[0.7rem] text-moon-faint">500ml</span>
        </button>
        <button
          onClick={() => add(250)}
          className="glass flex flex-col items-center gap-1 py-4 transition-all hover:bg-white/12 active:scale-95"
        >
          <Plus size={18} className="text-aurora" />
          <span className="text-caption text-moon">Cup</span>
          <span className="text-[0.7rem] text-moon-faint">250ml</span>
        </button>
      </div>

      {/* 7-day history */}
      <p className="mb-3 text-caption uppercase tracking-widest text-moon-faint">
        This week
      </p>
      <Card className="mb-6">
        <div className="flex h-28 items-end justify-between gap-2">
          {history.map((h) => {
            const barPct = Math.round((h.total / maxHist) * 100);
            const metGoal = h.total >= settings.daily_goal_ml;
            return (
              <div key={h.date} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-md transition-all"
                    style={{
                      height: `${Math.max(barPct, 3)}%`,
                      background: metGoal
                        ? "linear-gradient(180deg,#5FE3C8,#9FF0E0)"
                        : "rgba(95,227,200,0.3)",
                    }}
                  />
                </div>
                <span className="text-[0.6rem] text-moon-faint">
                  {format(parseISO(h.date), "EEEEE")}
                </span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Today's logs */}
      {todayLogs.length > 0 && (
        <>
          <p className="mb-3 text-caption uppercase tracking-widest text-moon-faint">
            Today
          </p>
          <div className="space-y-2">
            {todayLogs.map((l) => (
              <div
                key={l.id}
                className="group flex items-center gap-3 rounded-glass bg-white/5 px-4 py-3"
              >
                <Droplets size={16} className="text-aurora" />
                <span className="flex-1 text-caption text-moon">{l.amount_ml}ml</span>
                <span className="text-[0.7rem] text-moon-faint">
                  {format(parseISO(l.logged_at), "h:mm a")}
                </span>
                <button
                  onClick={() => remove(l.id)}
                  aria-label="Delete log"
                  className="text-moon-faint opacity-0 transition-opacity hover:text-dawn-300 group-hover:opacity-100"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      <Sheet open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Water settings">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-caption font-medium text-moon-muted">
              Daily goal · {(goal / 1000).toFixed(1)}L
            </label>
            <input
              type="range"
              min={1000}
              max={4000}
              step={100}
              value={goal}
              onChange={(e) => setGoal(Number(e.target.value))}
              className="w-full accent-aurora"
            />
          </div>
          <Input
            id="w-glass"
            type="number"
            label="Your glass size (ml)"
            value={glass}
            onChange={(e) => setGlass(Number(e.target.value))}
          />
          <Button className="w-full" onClick={saveSettings}>
            Save settings
          </Button>
        </div>
      </Sheet>
    </>
  );
}
