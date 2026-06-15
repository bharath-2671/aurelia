"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";
import { BookHeart, Search, Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FloatingActionButton, PageHeader } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { moodMeta } from "@/lib/moods";
import { JournalForm } from "./journal-form";
import { deleteJournalEntry, type JournalEntryView } from "./actions";

export function JournalClient({
  entries,
  tags,
  initialSearch,
  initialTag,
}: {
  entries: JournalEntryView[];
  tags: string[];
  initialSearch: string;
  initialTag: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [, start] = useTransition();
  const [search, setSearch] = useState(initialSearch);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<JournalEntryView | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  // Push search/tag into the URL so the server re-queries.
  const applyFilters = (next: { search?: string; tag?: string }) => {
    const params = new URLSearchParams();
    const s = next.search ?? search;
    const t = next.tag ?? initialTag;
    if (s) params.set("q", s);
    if (t) params.set("tag", t);
    router.push(`/journal${params.toString() ? `?${params}` : ""}`);
  };

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (e: JournalEntryView) => {
    setEditing(e);
    setFormOpen(true);
  };
  const remove = (id: string) =>
    start(async () => {
      const res = await deleteJournalEntry(id);
      if (res.error) toast(res.error, "error");
      else toast("Entry removed.");
      setConfirmId(null);
    });

  const hasFilter = initialSearch || initialTag;

  return (
    <>
      <PageHeader title="Journal" subtitle="Your private pages" />

      {/* Search */}
      <div className="mb-4 flex items-center gap-2 rounded-glass border border-white/15 bg-white/5 px-4">
        <Search size={16} className="text-moon-faint" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && applyFilters({ search })}
          placeholder="Search your entries"
          className="flex-1 bg-transparent py-3 text-body text-moon placeholder:text-moon-faint focus:outline-none"
        />
        {search && (
          <button
            onClick={() => {
              setSearch("");
              applyFilters({ search: "" });
            }}
            className="text-caption text-moon-faint hover:text-moon"
          >
            Clear
          </button>
        )}
      </div>

      {/* Tag chips */}
      {tags.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2">
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => applyFilters({ tag: initialTag === t ? "" : t })}
              className={`rounded-pill px-3 py-1 text-caption transition-all ${
                initialTag === t
                  ? "bg-gradient-to-r from-dawn-400 to-dawn-300 text-night-900"
                  : "bg-white/8 text-moon-muted hover:bg-white/12"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {entries.length === 0 ? (
        hasFilter ? (
          <div className="py-12 text-center animate-fade-up">
            <p className="font-display text-title text-moon">Nothing found</p>
            <p className="mt-1 text-caption text-moon-muted">
              No entries match. Try another word or tag.
            </p>
          </div>
        ) : (
          <EmptyState
            icon={BookHeart}
            title="Your first page awaits"
            description="Write whatever you're carrying. No one else will ever read this — it's yours."
            action={<Button onClick={openNew}>Write your first entry</Button>}
          />
        )
      ) : (
        <div className="space-y-3">
          {entries.map((e) => {
            const mood = moodMeta(e.mood);
            return (
              <Card key={e.id} accent={mood?.color} className="group">
                <div className="flex items-start gap-3">
                  {mood && <span className="text-2xl">{mood.emoji}</span>}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-caption text-moon-faint">
                        {format(parseISO(e.entry_date), "EEEE, MMM d")}
                      </p>
                      <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                        <button
                          onClick={() => openEdit(e)}
                          aria-label="Edit entry"
                          className="rounded-pill p-1 text-moon-muted hover:bg-white/10 hover:text-moon"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => setConfirmId(e.id)}
                          aria-label="Delete entry"
                          className="rounded-pill p-1 text-moon-muted hover:bg-white/10 hover:text-dawn-300"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    {e.title && (
                      <p className="mt-1 text-title text-moon">{e.title}</p>
                    )}
                    {e.body && (
                      <p className="mt-1 whitespace-pre-wrap text-body text-moon-muted line-clamp-4">
                        {e.body}
                      </p>
                    )}
                    {e.image_urls.length > 0 && (
                      <div className="mt-3 flex gap-2 overflow-x-auto">
                        {e.image_urls.map((u, i) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            key={i}
                            src={u}
                            alt=""
                            className="h-24 w-24 shrink-0 rounded-glass object-cover"
                          />
                        ))}
                      </div>
                    )}
                    {e.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {e.tags.map((t) => (
                          <span
                            key={t}
                            className="rounded-pill bg-white/8 px-2 py-0.5 text-[0.7rem] text-moon-faint"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <FloatingActionButton onClick={openNew} label="New entry" />
      <JournalForm open={formOpen} onClose={() => setFormOpen(false)} editing={editing} />
      <ConfirmDialog
        open={confirmId !== null}
        title="Delete this entry?"
        description="This page and its images will be removed from your journal. This can't be undone."
        onCancel={() => setConfirmId(null)}
        onConfirm={() => confirmId && remove(confirmId)}
      />
    </>
  );
}
