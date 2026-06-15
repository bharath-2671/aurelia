"use client";

import { useState, useTransition } from "react";
import { ChevronLeft, Bell, BellOff } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import {
  permissionState,
  requestPermission,
} from "@/lib/browser-notifications";
import { updateNotificationSettings } from "./actions";
import type { NotificationSettings } from "@/lib/database.types";

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 py-3 text-left"
    >
      <span>
        <span className="block text-body text-moon">{label}</span>
        {description && (
          <span className="block text-caption text-moon-faint">{description}</span>
        )}
      </span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-pill transition-colors ${
          checked ? "bg-gradient-to-r from-dawn-400 to-dawn-300" : "bg-white/15"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
            checked ? "translate-x-[1.375rem]" : "translate-x-0.5"
          }`}
        />
      </span>
    </button>
  );
}

export function NotificationSettingsClient({
  settings,
}: {
  settings: NotificationSettings;
}) {
  const toast = useToast();
  const [, start] = useTransition();
  const [s, setS] = useState(settings);
  const [perm, setPerm] = useState<string>(
    typeof window !== "undefined" ? permissionState() : "default"
  );

  const save = (patch: Partial<NotificationSettings>) => {
    const next = { ...s, ...patch };
    setS(next);
    start(async () => {
      const res = await updateNotificationSettings(patch);
      if (res.error) toast(res.error, "error");
    });
  };

  const enableBrowser = async () => {
    const result = await requestPermission();
    setPerm(result);
    if (result === "granted") {
      save({ browser_enabled: true });
      toast("Browser notifications on.", "celebrate");
    } else {
      toast("Permission was not granted.", "error");
    }
  };

  return (
    <>
      <Link
        href="/more"
        className="mb-4 inline-flex items-center gap-1 text-caption text-moon-muted hover:text-moon"
      >
        <ChevronLeft size={16} /> Back
      </Link>
      <PageHeader title="Notifications" subtitle="How and when we reach you" />

      {/* Browser push */}
      <Card variant="strong" className="mb-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-pill bg-dawn-300/20 text-dawn-200">
            {s.browser_enabled && perm === "granted" ? <Bell size={18} /> : <BellOff size={18} />}
          </span>
          <div className="flex-1">
            <p className="text-body text-moon">Browser notifications</p>
            <p className="text-caption text-moon-faint">
              {perm === "unsupported"
                ? "Not supported in this browser"
                : perm === "granted" && s.browser_enabled
                ? "On — you'll get gentle nudges"
                : perm === "denied"
                ? "Blocked — enable in browser settings"
                : "Off"}
            </p>
          </div>
          {perm !== "granted" && perm !== "unsupported" && (
            <Button variant="soft" onClick={enableBrowser}>
              Enable
            </Button>
          )}
          {perm === "granted" && (
            <Toggle
              checked={s.browser_enabled}
              onChange={(v) => save({ browser_enabled: v })}
              label=""
            />
          )}
        </div>
      </Card>

      {/* Per-type toggles */}
      <p className="mb-2 text-caption uppercase tracking-widest text-moon-faint">
        What to notify me about
      </p>
      <Card className="mb-6 divide-y divide-white/8">
        <Toggle
          checked={s.goal_reminders}
          onChange={(v) => save({ goal_reminders: v })}
          label="Goal deadlines"
          description="When a goal is due or overdue"
        />
        <Toggle
          checked={s.habit_reminders}
          onChange={(v) => save({ habit_reminders: v })}
          label="Habit reminders"
          description="When today's habits are still open"
        />
        <Toggle
          checked={s.water_reminders}
          onChange={(v) => save({ water_reminders: v })}
          label="Water reminders"
          description="When you're behind on hydration"
        />
        <Toggle
          checked={s.event_reminders}
          onChange={(v) => save({ event_reminders: v })}
          label="Event reminders"
          description="Before calendar events"
        />
        <Toggle
          checked={s.achievement_alerts}
          onChange={(v) => save({ achievement_alerts: v })}
          label="Achievements"
          description="When you earn a badge"
        />
      </Card>

      {/* Quiet hours */}
      <p className="mb-2 text-caption uppercase tracking-widest text-moon-faint">
        Quiet hours
      </p>
      <Card className="mb-6">
        <p className="mb-3 text-caption text-moon-muted">
          No notifications during these hours.
        </p>
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <label className="mb-1 block text-caption text-moon-faint">From</label>
            <input
              type="time"
              value={s.quiet_start?.slice(0, 5) ?? ""}
              onChange={(e) => save({ quiet_start: e.target.value || null })}
              className="w-full rounded-glass border border-white/15 bg-white/5 px-3 py-2 text-body text-moon focus:border-aurora/60 focus:outline-none"
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-caption text-moon-faint">To</label>
            <input
              type="time"
              value={s.quiet_end?.slice(0, 5) ?? ""}
              onChange={(e) => save({ quiet_end: e.target.value || null })}
              className="w-full rounded-glass border border-white/15 bg-white/5 px-3 py-2 text-body text-moon focus:border-aurora/60 focus:outline-none"
            />
          </div>
        </div>
        {(s.quiet_start || s.quiet_end) && (
          <button
            onClick={() => save({ quiet_start: null, quiet_end: null })}
            className="mt-3 text-caption text-moon-faint hover:text-moon"
          >
            Clear quiet hours
          </button>
        )}
      </Card>
    </>
  );
}
