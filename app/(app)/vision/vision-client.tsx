"use client";

import { useRef, useState, useTransition } from "react";
import { Sparkles, ImagePlus, Pencil, Trash2, X } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/field";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FloatingActionButton, PageHeader } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import {
  createVisionItem,
  updateVisionItem,
  setVisionImage,
  deleteVisionItem,
  type VisionItemView,
} from "./actions";

export function VisionClient({
  items,
  collections,
}: {
  items: VisionItemView[];
  collections: string[];
}) {
  const toast = useToast();
  const [, start] = useTransition();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<VisionItemView | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [activeCollection, setActiveCollection] = useState<string | null>(null);

  const shown = activeCollection
    ? items.filter((i) => i.collection === activeCollection)
    : items;

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (i: VisionItemView) => {
    setEditing(i);
    setFormOpen(true);
  };
  const remove = (id: string) =>
    start(async () => {
      const res = await deleteVisionItem(id);
      if (res.error) toast(res.error, "error");
      else toast("Removed from your board.");
      setConfirmId(null);
    });

  return (
    <>
      <PageHeader title="Vision board" subtitle="The life you're dreaming toward" />

      {collections.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCollection(null)}
            className={`rounded-pill px-3 py-1 text-caption transition-all ${
              activeCollection === null
                ? "bg-gradient-to-r from-dawn-400 to-dawn-300 text-night-900"
                : "bg-white/8 text-moon-muted hover:bg-white/12"
            }`}
          >
            All
          </button>
          {collections.map((c) => (
            <button
              key={c}
              onClick={() => setActiveCollection(c)}
              className={`rounded-pill px-3 py-1 text-caption transition-all ${
                activeCollection === c
                  ? "bg-gradient-to-r from-dawn-400 to-dawn-300 text-night-900"
                  : "bg-white/8 text-moon-muted hover:bg-white/12"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="Dream a little"
          description="Pin the places, feelings, and futures you're reaching for. This is where your someday lives."
          action={<Button onClick={openNew}>Add your first dream</Button>}
        />
      ) : (
        // Masonry via CSS columns.
        <div className="columns-2 gap-3 [column-fill:_balance]">
          {shown.map((it) => (
            <div
              key={it.id}
              className="group mb-3 break-inside-avoid overflow-hidden rounded-glass border border-white/10 bg-white/5"
            >
              {it.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={it.image_url} alt={it.title} className="w-full object-cover" />
              )}
              <div className="p-3">
                <p className="text-caption font-medium text-moon">{it.title}</p>
                {it.description && (
                  <p className="mt-1 text-[0.7rem] text-moon-muted line-clamp-3">
                    {it.description}
                  </p>
                )}
                {it.collection && (
                  <span className="mt-2 inline-block rounded-pill bg-white/10 px-2 py-0.5 text-[0.65rem] text-moon-faint">
                    {it.collection}
                  </span>
                )}
                <div className="mt-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    onClick={() => openEdit(it)}
                    aria-label="Edit"
                    className="rounded-pill p-1 text-moon-muted hover:bg-white/10 hover:text-moon"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() => setConfirmId(it.id)}
                    aria-label="Delete"
                    className="rounded-pill p-1 text-moon-muted hover:bg-white/10 hover:text-dawn-300"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <FloatingActionButton onClick={openNew} label="New dream" />
      <VisionForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editing={editing}
      />
      <ConfirmDialog
        open={confirmId !== null}
        title="Remove this dream?"
        description="It will be removed from your vision board. This can't be undone."
        onCancel={() => setConfirmId(null)}
        onConfirm={() => confirmId && remove(confirmId)}
      />
    </>
  );
}

function VisionForm({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing: VisionItemView | null;
}) {
  const toast = useToast();
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [title, setTitle] = useState(editing?.title ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [collection, setCollection] = useState(editing?.collection ?? "");

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const submit = () => {
    start(async () => {
      if (editing) {
        const res = await updateVisionItem(editing.id, { title, description, collection });
        if (res.error) return toast(res.error, "error");
        if (file) {
          const fd = new FormData();
          fd.append("image", file);
          await setVisionImage(editing.id, fd);
        }
        toast("Dream updated.");
      } else {
        const fd = new FormData();
        if (file) fd.append("image", file);
        const res = await createVisionItem({ title, description, collection }, fd);
        if (res.error) return toast(res.error, "error");
        toast("Dream added.", "celebrate");
      }
      setFile(null);
      setPreview(null);
      onClose();
    });
  };

  return (
    <Sheet open={open} onClose={onClose} title={editing ? "Edit dream" : "New dream"}>
      <div className="space-y-4">
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pick} />
        <button
          onClick={() => fileRef.current?.click()}
          className="relative flex h-40 w-full items-center justify-center overflow-hidden rounded-glass border border-dashed border-white/20 bg-white/5 hover:bg-white/8"
        >
          {preview || editing?.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview ?? editing?.image_url ?? ""}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <span className="flex flex-col items-center gap-2 text-moon-muted">
              <ImagePlus size={24} />
              <span className="text-caption">Add an image</span>
            </span>
          )}
        </button>

        <Input
          id="v-title"
          label="What are you dreaming of?"
          placeholder="Name it"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Textarea
          id="v-desc"
          label="Why it calls to you"
          placeholder="A few words (optional)"
          value={description ?? ""}
          onChange={(e) => setDescription(e.target.value)}
        />
        <Input
          id="v-coll"
          label="Collection"
          placeholder="e.g. Travel, Home, Career"
          value={collection ?? ""}
          onChange={(e) => setCollection(e.target.value)}
        />
        <Button className="w-full" loading={pending} onClick={submit}>
          {editing ? "Save changes" : "Add to board"}
        </Button>
      </div>
    </Sheet>
  );
}
