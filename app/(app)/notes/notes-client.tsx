"use client";

import { useState, useTransition } from "react";
import { StickyNote, Pin, PinOff, Pencil, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/field";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FloatingActionButton, PageHeader } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import {
  createNote,
  updateNote,
  toggleNotePin,
  deleteNote,
} from "./actions";
import type { Note } from "@/lib/database.types";

const COLORS = ["#F3A6C0", "#B98AD9", "#7C5BC9", "#5FE3C8", "#FFC9A3"];

export function NotesClient({ notes }: { notes: Note[] }) {
  const toast = useToast();
  const [, start] = useTransition();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Note | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (n: Note) => {
    setEditing(n);
    setFormOpen(true);
  };
  const pin = (n: Note) =>
    start(async () => {
      const res = await toggleNotePin(n.id, !n.is_pinned);
      if (res.error) toast(res.error, "error");
    });
  const remove = (id: string) =>
    start(async () => {
      const res = await deleteNote(id);
      if (res.error) toast(res.error, "error");
      else toast("Note removed.");
      setConfirmId(null);
    });

  return (
    <>
      <PageHeader title="Notes" subtitle="Quick thoughts, kept close" />

      {notes.length === 0 ? (
        <EmptyState
          icon={StickyNote}
          title="A blank page"
          description="Jot down anything — a thought, a list, a reminder to be kind to yourself."
          action={<Button onClick={openNew}>Write a note</Button>}
        />
      ) : (
        <div className="columns-2 gap-3 [column-fill:_balance]">
          {notes.map((n) => (
            <div
              key={n.id}
              className="group mb-3 break-inside-avoid rounded-glass border border-white/10 p-4"
              style={{
                background: n.color
                  ? `linear-gradient(160deg, ${n.color}22, rgba(255,255,255,0.04))`
                  : "rgba(255,255,255,0.05)",
                borderColor: n.color ? `${n.color}44` : undefined,
              }}
            >
              <div className="mb-1 flex items-start justify-between gap-2">
                {n.title && (
                  <p className="text-caption font-semibold text-moon">{n.title}</p>
                )}
                <button
                  onClick={() => pin(n)}
                  aria-label={n.is_pinned ? "Unpin" : "Pin"}
                  className={`shrink-0 ${n.is_pinned ? "text-dawn-200" : "text-moon-faint opacity-0 group-hover:opacity-100"}`}
                >
                  {n.is_pinned ? <Pin size={13} /> : <PinOff size={13} />}
                </button>
              </div>
              {n.body && (
                <p className="whitespace-pre-wrap text-[0.8rem] text-moon-muted">
                  {n.body}
                </p>
              )}
              {n.category && (
                <span className="mt-2 inline-block rounded-pill bg-white/10 px-2 py-0.5 text-[0.65rem] text-moon-faint">
                  {n.category}
                </span>
              )}
              <div className="mt-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  onClick={() => openEdit(n)}
                  aria-label="Edit note"
                  className="rounded-pill p-1 text-moon-muted hover:bg-white/10 hover:text-moon"
                >
                  <Pencil size={13} />
                </button>
                <button
                  onClick={() => setConfirmId(n.id)}
                  aria-label="Delete note"
                  className="rounded-pill p-1 text-moon-muted hover:bg-white/10 hover:text-dawn-300"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <FloatingActionButton onClick={openNew} label="New note" />
      <NoteForm open={formOpen} onClose={() => setFormOpen(false)} editing={editing} />
      <ConfirmDialog
        open={confirmId !== null}
        title="Delete this note?"
        description="It will be removed. This can't be undone."
        onCancel={() => setConfirmId(null)}
        onConfirm={() => confirmId && remove(confirmId)}
      />
    </>
  );
}

function NoteForm({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing: Note | null;
}) {
  const toast = useToast();
  const [pending, start] = useTransition();
  const [title, setTitle] = useState(editing?.title ?? "");
  const [body, setBody] = useState(editing?.body ?? "");
  const [category, setCategory] = useState(editing?.category ?? "");
  const [color, setColor] = useState(editing?.color ?? "");

  const submit = () => {
    start(async () => {
      const payload = { title, body, category, color: color || null };
      const res = editing
        ? await updateNote(editing.id, payload)
        : await createNote(payload);
      if (res.error) return toast(res.error, "error");
      toast(editing ? "Note saved." : "Note saved.");
      onClose();
    });
  };

  return (
    <Sheet open={open} onClose={onClose} title={editing ? "Edit note" : "New note"}>
      <div className="space-y-4">
        <Input
          id="n-title"
          label="Title"
          placeholder="Optional"
          value={title ?? ""}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Textarea
          id="n-body"
          label="Note"
          placeholder="Write it down"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <Input
          id="n-cat"
          label="Category"
          placeholder="e.g. Ideas, To-do"
          value={category ?? ""}
          onChange={(e) => setCategory(e.target.value)}
        />
        <div className="space-y-2">
          <label className="block text-caption font-medium text-moon-muted">Color</label>
          <div className="flex gap-3">
            <button
              onClick={() => setColor("")}
              aria-label="No color"
              className={`flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-caption text-moon-faint ${
                color === "" ? "ring-2 ring-white ring-offset-2 ring-offset-night-800" : ""
              }`}
            >
              ×
            </button>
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
        <Button className="w-full" loading={pending} onClick={submit}>
          {editing ? "Save changes" : "Save note"}
        </Button>
      </div>
    </Sheet>
  );
}
