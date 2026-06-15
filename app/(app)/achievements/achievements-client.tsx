"use client";

import { useState, useTransition } from "react";
import { format, parseISO } from "date-fns";
import { Trophy, Trash2, Lock } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageHeader } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { ACHIEVEMENTS } from "@/lib/achievements";
import { deleteAchievement } from "./actions";
import type { Achievement } from "@/lib/database.types";

export function AchievementsClient({ earned }: { earned: Achievement[] }) {
  const toast = useToast();
  const [, start] = useTransition();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const earnedKeys = new Set(earned.map((e) => e.key));
  const locked = ACHIEVEMENTS.filter((a) => !earnedKeys.has(a.key));

  const remove = (id: string) =>
    start(async () => {
      const res = await deleteAchievement(id);
      if (res.error) toast(res.error, "error");
      else toast("Removed.");
      setConfirmId(null);
    });

  return (
    <>
      <PageHeader
        title="Achievements"
        subtitle={
          earned.length
            ? `${earned.length} of ${ACHIEVEMENTS.length} earned`
            : "Little wins, gathered"
        }
      />

      {earned.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="Your first win is waiting"
          description="Create a goal, start a habit, write a page — each first earns a badge. They'll gather here."
        />
      ) : (
        <>
          <div className="mb-8 grid grid-cols-3 gap-3">
            {earned.map((a) => (
              <div
                key={a.id}
                className="group relative flex flex-col items-center gap-2 rounded-glass border border-white/15 bg-white/8 p-4 text-center"
              >
                <span className="text-4xl">{a.icon}</span>
                <span className="text-[0.7rem] font-medium leading-tight text-moon">
                  {a.title}
                </span>
                <span className="text-[0.6rem] text-moon-faint">
                  {format(parseISO(a.earned_at), "MMM d")}
                </span>
                <button
                  onClick={() => setConfirmId(a.id)}
                  aria-label="Remove achievement"
                  className="absolute right-1 top-1 rounded-pill p-1 text-moon-faint opacity-0 transition-opacity hover:text-dawn-300 group-hover:opacity-100"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {locked.length > 0 && (
        <>
          <p className="mb-3 text-caption uppercase tracking-widest text-moon-faint">
            Still to come
          </p>
          <div className="grid grid-cols-3 gap-3">
            {locked.map((a) => (
              <div
                key={a.key}
                className="flex flex-col items-center gap-2 rounded-glass border border-white/8 bg-white/3 p-4 text-center opacity-50"
                title={a.description}
              >
                <span className="relative text-4xl grayscale">
                  {a.icon}
                  <Lock
                    size={12}
                    className="absolute -right-1 -top-1 text-moon-faint"
                  />
                </span>
                <span className="text-[0.7rem] font-medium leading-tight text-moon-muted">
                  {a.title}
                </span>
                <span className="text-[0.6rem] text-moon-faint">{a.description}</span>
              </div>
            ))}
          </div>
        </>
      )}

      <ConfirmDialog
        open={confirmId !== null}
        title="Remove this badge?"
        description="It will leave your gallery, but you can earn it again. This can't be undone."
        confirmLabel="Remove"
        onCancel={() => setConfirmId(null)}
        onConfirm={() => confirmId && remove(confirmId)}
      />
    </>
  );
}
