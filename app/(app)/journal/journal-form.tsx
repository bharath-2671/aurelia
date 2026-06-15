"use client";

import { useRef, useState, useTransition } from "react";
import { ImagePlus, X } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { MOODS } from "@/lib/moods";
import {
  createJournalEntry,
  updateJournalEntry,
  addJournalImage,
  type JournalEntryView,
} from "./actions";

export function JournalForm({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing?: JournalEntryView | null;
}) {
  const toast = useToast();
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(editing?.title ?? "");
  const [body, setBody] = useState(editing?.body ?? "");
  const [mood, setMood] = useState<number | null>(editing?.mood ?? null);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>(editing?.tags ?? []);

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagInput("");
  };

  const submit = () => {
    start(async () => {
      const payload = { title, body, mood, tags };
      const res = editing
        ? await updateJournalEntry(editing.id, payload)
        : await createJournalEntry(payload);
      if (res.error) return toast(res.error, "error");
      toast(editing ? "Entry saved." : "Entry saved.", "celebrate");
      onClose();
    });
  };

  const uploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) {
      if (!editing) toast("Save the entry first, then add images.", "error");
      return;
    }
    start(async () => {
      const fd = new FormData();
      fd.append("image", file);
      const res = await addJournalImage(editing.id, fd);
      if (res.error) toast(res.error, "error");
      else toast("Image added.");
    });
  };

  return (
    <Sheet open={open} onClose={onClose} title={editing ? "Edit entry" : "New entry"}>
      <div className="space-y-4">
        <Input
          id="j-title"
          label="Title"
          placeholder="A few words (optional)"
          value={title ?? ""}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Textarea
          id="j-body"
          label="What's on your mind?"
          placeholder="Write freely. This is just for you."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="min-h-[160px]"
        />

        <div className="space-y-2">
          <label className="block text-caption font-medium text-moon-muted">
            How are you feeling?
          </label>
          <div className="flex justify-between">
            {MOODS.map((m) => (
              <button
                key={m.value}
                onClick={() => setMood(mood === m.value ? null : m.value)}
                className={`flex flex-col items-center gap-1 rounded-glass px-2 py-2 transition-all ${
                  mood === m.value ? "scale-110 bg-white/10" : "opacity-60 hover:opacity-100"
                }`}
              >
                <span className="text-2xl">{m.emoji}</span>
                <span className="text-[0.6rem] text-moon-faint">{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-caption font-medium text-moon-muted">Tags</label>
          <div className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 rounded-pill bg-white/10 px-3 py-1 text-caption text-moon"
              >
                {t}
                <button onClick={() => setTags(tags.filter((x) => x !== t))} aria-label={`Remove ${t}`}>
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder="Add a tag, press enter"
            className="w-full rounded-glass border border-white/15 bg-white/5 px-4 py-2.5 text-caption text-moon placeholder:text-moon-faint focus:border-aurora/60 focus:outline-none"
          />
        </div>

        {editing && (
          <>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={uploadImage}
            />
            <button
              onClick={() => fileRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-glass border border-dashed border-white/20 py-3 text-caption text-moon-muted hover:bg-white/5"
            >
              <ImagePlus size={16} /> Add an image
            </button>
            {editing.image_urls.length > 0 && (
              <div className="flex gap-2 overflow-x-auto">
                {editing.image_urls.map((u, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={u}
                    alt=""
                    className="h-20 w-20 shrink-0 rounded-glass object-cover"
                  />
                ))}
              </div>
            )}
          </>
        )}

        <Button className="w-full" loading={pending} onClick={submit}>
          {editing ? "Save changes" : "Save entry"}
        </Button>
      </div>
    </Sheet>
  );
}
