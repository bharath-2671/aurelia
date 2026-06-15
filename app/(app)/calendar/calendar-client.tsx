"use client";

import { useMemo, useState, useTransition } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  isSameMonth,
  isSameDay,
  isToday,
} from "date-fns";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Pencil,
  Trash2,
  Repeat,
  Bell,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FloatingActionButton, PageHeader } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { occurrencesInWindow } from "@/lib/recurrence";
import { EventForm } from "./event-form";
import { deleteEvent } from "./actions";
import type { CalendarEvent } from "@/lib/database.types";

function dayKey(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

export function CalendarClient({ events }: { events: CalendarEvent[] }) {
  const toast = useToast();
  const [, start] = useTransition();
  const [cursor, setCursor] = useState(new Date());
  const [selected, setSelected] = useState(new Date());
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  // Build the 6-week grid for the visible month.
  const gridStart = startOfWeek(startOfMonth(cursor));
  const gridEnd = endOfWeek(endOfMonth(cursor));

  const days = useMemo(() => {
    const out: Date[] = [];
    let d = gridStart;
    while (d <= gridEnd) {
      out.push(d);
      d = addDays(d, 1);
    }
    return out;
  }, [gridStart.getTime(), gridEnd.getTime()]);

  // Map of dayKey -> events occurring that day (recurrence expanded).
  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of events) {
      const keys = occurrencesInWindow(ev, gridStart, gridEnd);
      for (const k of keys) {
        if (!map.has(k)) map.set(k, []);
        map.get(k)!.push(ev);
      }
    }
    return map;
  }, [events, gridStart.getTime(), gridEnd.getTime()]);

  const selectedEvents = (eventsByDay.get(dayKey(selected)) ?? []).sort((a, b) =>
    a.starts_at.localeCompare(b.starts_at)
  );

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (e: CalendarEvent) => {
    setEditing(e);
    setFormOpen(true);
  };
  const remove = (id: string) =>
    start(async () => {
      const res = await deleteEvent(id);
      if (res.error) toast(res.error, "error");
      else toast("Event removed.");
      setConfirmId(null);
    });

  return (
    <>
      <PageHeader title="Calendar" subtitle="The days ahead" />

      {/* Month nav */}
      <div className="mb-4 flex items-center justify-between">
        <button
          onClick={() => setCursor(addMonths(cursor, -1))}
          aria-label="Previous month"
          className="rounded-pill p-2 text-moon-muted hover:bg-white/10 hover:text-moon"
        >
          <ChevronLeft size={20} />
        </button>
        <p className="font-display text-title text-moon">{format(cursor, "MMMM yyyy")}</p>
        <button
          onClick={() => setCursor(addMonths(cursor, 1))}
          aria-label="Next month"
          className="rounded-pill p-2 text-moon-muted hover:bg-white/10 hover:text-moon"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Month grid */}
      <Card variant="strong" className="!p-3">
        <div className="grid grid-cols-7 gap-1">
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
            <div key={i} className="py-1 text-center text-[0.65rem] text-moon-faint">
              {d}
            </div>
          ))}
          {days.map((d) => {
            const k = dayKey(d);
            const dayEvents = eventsByDay.get(k) ?? [];
            const inMonth = isSameMonth(d, cursor);
            const isSel = isSameDay(d, selected);
            const today = isToday(d);
            return (
              <button
                key={k}
                onClick={() => setSelected(d)}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-glass text-caption transition-all ${
                  isSel
                    ? "bg-gradient-to-br from-dawn-400 to-dawn-300 text-night-900"
                    : today
                    ? "bg-white/10 text-moon"
                    : inMonth
                    ? "text-moon hover:bg-white/5"
                    : "text-moon-faint/50"
                }`}
              >
                <span className={today && !isSel ? "font-semibold" : ""}>
                  {format(d, "d")}
                </span>
                {dayEvents.length > 0 && (
                  <div className="absolute bottom-1 flex gap-0.5">
                    {dayEvents.slice(0, 3).map((e, i) => (
                      <span
                        key={i}
                        className="h-1 w-1 rounded-full"
                        style={{
                          background: isSel ? "rgba(26,21,48,0.6)" : e.color ?? "#B98AD9",
                        }}
                      />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Selected day detail */}
      <div className="mt-6">
        <p className="mb-3 text-caption uppercase tracking-widest text-moon-faint">
          {format(selected, "EEEE, MMMM d")}
        </p>
        {selectedEvents.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-body text-moon-muted">Nothing planned.</p>
            <button
              onClick={openNew}
              className="mt-2 text-caption text-aurora hover:underline"
            >
              Add something
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {selectedEvents.map((e) => (
              <Card key={e.id} accent={e.color}>
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-title text-moon">{e.title}</p>
                    <p className="mt-0.5 text-caption text-moon-muted">
                      {e.all_day
                        ? "All day"
                        : format(new Date(e.starts_at), "h:mm a")}
                    </p>
                    {e.description && (
                      <p className="mt-1 text-caption text-moon-faint">{e.description}</p>
                    )}
                    <div className="mt-2 flex gap-3 text-[0.7rem] text-moon-faint">
                      {e.recurrence && (
                        <span className="inline-flex items-center gap-1">
                          <Repeat size={11} /> {e.recurrence}
                        </span>
                      )}
                      {e.reminder_minutes != null && (
                        <span className="inline-flex items-center gap-1">
                          <Bell size={11} />
                          {e.reminder_minutes === 0
                            ? "at time"
                            : `${e.reminder_minutes}m before`}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      onClick={() => openEdit(e)}
                      aria-label="Edit event"
                      className="rounded-pill p-1.5 text-moon-muted hover:bg-white/10 hover:text-moon"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => setConfirmId(e.id)}
                      aria-label="Delete event"
                      className="rounded-pill p-1.5 text-moon-muted hover:bg-white/10 hover:text-dawn-300"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {events.length === 0 && (
        <EmptyState
          icon={CalendarDays}
          title="Your calendar is open"
          description="Add the moments that matter — deadlines, plans, the things you're looking forward to."
          action={<Button onClick={openNew}>Add your first event</Button>}
          className="!min-h-[30vh]"
        />
      )}

      <FloatingActionButton onClick={openNew} label="New event" />
      <EventForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editing={editing}
        defaultDate={selected}
      />
      <ConfirmDialog
        open={confirmId !== null}
        title="Delete this event?"
        description="It will be removed from your calendar. This can't be undone."
        onCancel={() => setConfirmId(null)}
        onConfirm={() => confirmId && remove(confirmId)}
      />
    </>
  );
}
