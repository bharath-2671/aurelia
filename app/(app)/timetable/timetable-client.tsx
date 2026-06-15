"use client";

import { useState, useTransition } from "react";
import { Calendar, MapPin, Pencil, Trash2, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FloatingActionButton, PageHeader } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { TimetableForm } from "./timetable-form";
import { deleteTimetableEntry } from "./actions";
import type { TimetableEntry } from "@/lib/database.types";

const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function fmtTime(t: string): string {
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

export function TimetableClient({ entries }: { entries: TimetableEntry[] }) {
  const toast = useToast();
  const [, start] = useTransition();
  const [selectedDay, setSelectedDay] = useState<number>(() => new Date().getDay());
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<TimetableEntry | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const dayEntries = entries
    .filter((e) => e.day_of_week === selectedDay)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  // Count per day for the selector dots.
  const countByDay = (d: number) => entries.filter((e) => e.day_of_week === d).length;

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (e: TimetableEntry) => {
    setEditing(e);
    setFormOpen(true);
  };

  const remove = (id: string) =>
    start(async () => {
      const res = await deleteTimetableEntry(id);
      if (res.error) toast(res.error, "error");
      else toast("Block removed.");
      setConfirmId(null);
    });

  return (
    <>
      <PageHeader
        title="Timetable"
        subtitle={entries.length ? "Your week, gently structured" : "Your weekly rhythm"}
      />

      {/* Day selector */}
      <div className="mb-6 flex gap-1.5 overflow-x-auto pb-1">
        {DAYS_SHORT.map((label, i) => {
          const active = i === selectedDay;
          const count = countByDay(i);
          return (
            <button
              key={i}
              onClick={() => setSelectedDay(i)}
              className={`flex min-w-[3rem] flex-1 flex-col items-center gap-1 rounded-glass py-2.5 transition-all ${
                active
                  ? "bg-gradient-to-b from-dawn-400 to-dawn-300 text-night-900"
                  : "bg-white/5 text-moon-muted hover:bg-white/10"
              }`}
            >
              <span className="text-caption font-medium">{label}</span>
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  count > 0
                    ? active
                      ? "bg-night-900/50"
                      : "bg-dawn-300"
                    : "bg-transparent"
                }`}
              />
            </button>
          );
        })}
      </div>

      {entries.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No blocks yet"
          description="Build the shape of your week — classes, study time, the things that anchor your days."
          action={<Button onClick={openNew}>Add your first block</Button>}
        />
      ) : dayEntries.length === 0 ? (
        <div className="py-12 text-center animate-fade-up">
          <p className="font-display text-title text-moon">
            {DAYS_LONG[selectedDay]} is open
          </p>
          <p className="mt-1 text-caption text-moon-muted">
            Nothing scheduled. A little space to breathe.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {dayEntries.map((e) => (
            <Card key={e.id} accent={e.color} className="group">
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center pt-0.5">
                  <span className="text-caption font-medium text-moon">
                    {fmtTime(e.start_time.slice(0, 5))}
                  </span>
                  <span className="my-1 h-6 w-px bg-white/15" />
                  <span className="text-[0.7rem] text-moon-faint">
                    {fmtTime(e.end_time.slice(0, 5))}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-title text-moon">{e.title}</p>
                  {e.category && (
                    <p className="text-caption text-moon-muted">{e.category}</p>
                  )}
                  {e.location && (
                    <p className="mt-1 inline-flex items-center gap-1 text-caption text-moon-faint">
                      <MapPin size={12} /> {e.location}
                    </p>
                  )}
                  {e.notes && (
                    <p className="mt-1 text-caption text-moon-faint">{e.notes}</p>
                  )}
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => openEdit(e)}
                    aria-label="Edit block"
                    className="rounded-pill p-1.5 text-moon-muted hover:bg-white/10 hover:text-moon"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => setConfirmId(e.id)}
                    aria-label="Delete block"
                    className="rounded-pill p-1.5 text-moon-muted hover:bg-white/10 hover:text-dawn-300"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </Card>
          ))}
          <p className="flex items-center justify-center gap-1.5 pt-2 text-caption text-moon-faint">
            <Clock size={12} /> Repeats every {DAYS_LONG[selectedDay]}
          </p>
        </div>
      )}

      <FloatingActionButton onClick={openNew} label="New block" />
      <TimetableForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editing={editing}
        defaultDay={selectedDay}
      />
      <ConfirmDialog
        open={confirmId !== null}
        title="Remove this block?"
        description="It will be removed from your weekly timetable. This can't be undone."
        onCancel={() => setConfirmId(null)}
        onConfirm={() => confirmId && remove(confirmId)}
      />
    </>
  );
}
