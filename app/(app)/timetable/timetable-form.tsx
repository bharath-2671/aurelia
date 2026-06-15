"use client";

import { useState, useTransition } from "react";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea, Select } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import {
  createTimetableEntry,
  updateTimetableEntry,
} from "./actions";
import type { TimetableEntry } from "@/lib/database.types";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const COLORS = ["#F3A6C0", "#B98AD9", "#7C5BC9", "#5FE3C8", "#FFC9A3"];

export function TimetableForm({
  open,
  onClose,
  editing,
  defaultDay,
}: {
  open: boolean;
  onClose: () => void;
  editing?: TimetableEntry | null;
  defaultDay?: number;
}) {
  const toast = useToast();
  const [pending, start] = useTransition();

  const [title, setTitle] = useState(editing?.title ?? "");
  const [category, setCategory] = useState(editing?.category ?? "");
  const [color, setColor] = useState(editing?.color ?? COLORS[1]);
  const [day, setDay] = useState<number>(editing?.day_of_week ?? defaultDay ?? 1);
  const [startTime, setStartTime] = useState(editing?.start_time?.slice(0, 5) ?? "09:00");
  const [endTime, setEndTime] = useState(editing?.end_time?.slice(0, 5) ?? "10:00");
  const [location, setLocation] = useState(editing?.location ?? "");
  const [notes, setNotes] = useState(editing?.notes ?? "");

  const submit = () => {
    start(async () => {
      const payload = {
        title,
        category,
        color,
        day_of_week: day,
        start_time: startTime,
        end_time: endTime,
        location,
        notes,
      };
      const res = editing
        ? await updateTimetableEntry(editing.id, payload)
        : await createTimetableEntry(payload);
      if (res.error) return toast(res.error, "error");
      toast(editing ? "Block updated." : "Block added.");
      onClose();
    });
  };

  return (
    <Sheet open={open} onClose={onClose} title={editing ? "Edit block" : "New block"}>
      <div className="space-y-4">
        <Input
          id="t-title"
          label="What is it?"
          placeholder="e.g. Biology lecture"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            id="t-cat"
            label="Type"
            placeholder="Class, Study…"
            value={category ?? ""}
            onChange={(e) => setCategory(e.target.value)}
          />
          <Select
            id="t-day"
            label="Day"
            value={day}
            onChange={(e) => setDay(Number(e.target.value))}
          >
            {DAYS.map((d, i) => (
              <option key={i} value={i} className="bg-night-800">
                {d}
              </option>
            ))}
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            id="t-start"
            type="time"
            label="Starts"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
          <Input
            id="t-end"
            type="time"
            label="Ends"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </div>
        <Input
          id="t-loc"
          label="Where"
          placeholder="Room, building, link…"
          value={location ?? ""}
          onChange={(e) => setLocation(e.target.value)}
        />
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
          id="t-notes"
          label="Notes"
          placeholder="Anything to remember"
          value={notes ?? ""}
          onChange={(e) => setNotes(e.target.value)}
        />
        <Button className="w-full" loading={pending} onClick={submit}>
          {editing ? "Save changes" : "Add block"}
        </Button>
      </div>
    </Sheet>
  );
}
