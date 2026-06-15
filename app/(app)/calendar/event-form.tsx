"use client";

import { useState, useTransition } from "react";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea, Select } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { createEvent, updateEvent } from "./actions";
import type { CalendarEvent } from "@/lib/database.types";

const COLORS = ["#F3A6C0", "#B98AD9", "#7C5BC9", "#5FE3C8", "#FFC9A3"];

/** Build a datetime-local string from a Date. */
function toLocalInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function EventForm({
  open,
  onClose,
  editing,
  defaultDate,
}: {
  open: boolean;
  onClose: () => void;
  editing?: CalendarEvent | null;
  defaultDate?: Date;
}) {
  const toast = useToast();
  const [pending, start] = useTransition();

  const initialStart = editing
    ? toLocalInput(new Date(editing.starts_at))
    : toLocalInput(defaultDate ?? new Date());

  const [title, setTitle] = useState(editing?.title ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [startsAt, setStartsAt] = useState(initialStart);
  const [allDay, setAllDay] = useState(editing?.all_day ?? false);
  const [color, setColor] = useState(editing?.color ?? COLORS[0]);
  const [recurrence, setRecurrence] = useState(editing?.recurrence ?? "");
  const [reminder, setReminder] = useState<string>(
    editing?.reminder_minutes != null ? String(editing.reminder_minutes) : ""
  );

  const submit = () => {
    start(async () => {
      const payload = {
        title,
        description,
        color,
        starts_at: new Date(startsAt).toISOString(),
        all_day: allDay,
        recurrence: (recurrence || null) as CalendarEvent["recurrence"],
        reminder_minutes: reminder ? Number(reminder) : null,
      };
      const res = editing
        ? await updateEvent(editing.id, payload)
        : await createEvent(payload);
      if (res.error) return toast(res.error, "error");
      toast(editing ? "Event updated." : "Event added.");
      onClose();
    });
  };

  return (
    <Sheet open={open} onClose={onClose} title={editing ? "Edit event" : "New event"}>
      <div className="space-y-4">
        <Input
          id="e-title"
          label="What's happening?"
          placeholder="Name your event"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Input
          id="e-start"
          type="datetime-local"
          label="When"
          value={startsAt}
          onChange={(e) => setStartsAt(e.target.value)}
        />
        <label className="flex items-center gap-3 text-caption text-moon-muted">
          <input
            type="checkbox"
            checked={allDay}
            onChange={(e) => setAllDay(e.target.checked)}
            className="h-4 w-4 accent-dawn-300"
          />
          All day
        </label>
        <div className="grid grid-cols-2 gap-3">
          <Select
            id="e-rec"
            label="Repeats"
            value={recurrence}
            onChange={(e) => setRecurrence(e.target.value)}
          >
            <option className="bg-night-800" value="">Never</option>
            <option className="bg-night-800" value="daily">Daily</option>
            <option className="bg-night-800" value="weekly">Weekly</option>
            <option className="bg-night-800" value="monthly">Monthly</option>
            <option className="bg-night-800" value="yearly">Yearly</option>
          </Select>
          <Select
            id="e-rem"
            label="Remind me"
            value={reminder}
            onChange={(e) => setReminder(e.target.value)}
          >
            <option className="bg-night-800" value="">No reminder</option>
            <option className="bg-night-800" value="0">At time</option>
            <option className="bg-night-800" value="10">10 min before</option>
            <option className="bg-night-800" value="30">30 min before</option>
            <option className="bg-night-800" value="60">1 hour before</option>
            <option className="bg-night-800" value="1440">1 day before</option>
          </Select>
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
        <Textarea
          id="e-desc"
          label="Notes"
          placeholder="Details, links, anything"
          value={description ?? ""}
          onChange={(e) => setDescription(e.target.value)}
        />
        <Button className="w-full" loading={pending} onClick={submit}>
          {editing ? "Save changes" : "Add event"}
        </Button>
      </div>
    </Sheet>
  );
}
