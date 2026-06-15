"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow, parseISO } from "date-fns";
import {
  Bell,
  Target,
  Sparkles,
  Droplets,
  CalendarDays,
  Trophy,
  Info,
  Check,
  Trash2,
} from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import {
  listNotifications,
  markRead,
  markAllRead,
  deleteNotification,
  clearAllNotifications,
} from "./actions";
import type { AppNotification, NotificationType } from "@/lib/database.types";

const ICONS: Record<NotificationType, typeof Bell> = {
  goal: Target,
  habit: Sparkles,
  water: Droplets,
  event: CalendarDays,
  achievement: Trophy,
  system: Info,
};

export function NotificationBell({ initialCount }: { initialCount: number }) {
  const router = useRouter();
  const toast = useToast();
  const [, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    setLoading(true);
    const data = await listNotifications();
    setItems(data);
    setCount(data.filter((n) => !n.is_read).length);
    setLoading(false);
  };

  useEffect(() => {
    if (open) refresh();
  }, [open]);

  const openNotif = (n: AppNotification) => {
    start(async () => {
      if (!n.is_read) await markRead(n.id);
      setOpen(false);
      if (n.link) router.push(n.link);
    });
  };

  const remove = (id: string) =>
    start(async () => {
      await deleteNotification(id);
      setItems((prev) => prev.filter((n) => n.id !== id));
      setCount((c) => Math.max(0, c - (items.find((n) => n.id === id && !n.is_read) ? 1 : 0)));
    });

  const allRead = () =>
    start(async () => {
      await markAllRead();
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setCount(0);
    });

  const clearAll = () =>
    start(async () => {
      await clearAllNotifications();
      setItems([]);
      setCount(0);
      toast("Cleared.");
    });

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Notifications"
        className="relative rounded-pill p-2 text-moon-muted transition-colors hover:bg-white/10 hover:text-moon"
      >
        <Bell size={20} />
        {count > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-dawn-300 px-1 text-[0.6rem] font-bold text-night-900">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>

      <Sheet open={open} onClose={() => setOpen(false)} title="Notifications">
        {items.length > 0 && (
          <div className="mb-3 flex items-center justify-between text-caption">
            <button onClick={allRead} className="text-aurora hover:underline">
              Mark all read
            </button>
            <button onClick={clearAll} className="text-moon-faint hover:text-dawn-300">
              Clear all
            </button>
          </div>
        )}

        {loading ? (
          <p className="py-8 text-center text-caption text-moon-faint">Loading…</p>
        ) : items.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="All quiet"
            description="No notifications right now. We'll gently nudge you when something needs you."
            className="!min-h-[30vh]"
          />
        ) : (
          <div className="space-y-2">
            {items.map((n) => {
              const Icon = ICONS[n.type];
              return (
                <div
                  key={n.id}
                  className={`group flex items-start gap-3 rounded-glass border p-3 transition-colors ${
                    n.is_read
                      ? "border-white/8 bg-white/3"
                      : "border-dawn-300/30 bg-white/8"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-pill ${
                      n.is_read ? "bg-white/8 text-moon-faint" : "bg-dawn-300/20 text-dawn-200"
                    }`}
                  >
                    <Icon size={15} />
                  </span>
                  <button
                    onClick={() => openNotif(n)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="text-caption font-medium text-moon">{n.title}</p>
                    {n.body && (
                      <p className="text-[0.75rem] text-moon-muted">{n.body}</p>
                    )}
                    <p className="mt-0.5 text-[0.65rem] text-moon-faint">
                      {formatDistanceToNow(parseISO(n.created_at), { addSuffix: true })}
                    </p>
                  </button>
                  <div className="flex shrink-0 flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    {!n.is_read && (
                      <button
                        onClick={() => start(async () => { await markRead(n.id); setItems((p) => p.map((x) => x.id === n.id ? { ...x, is_read: true } : x)); setCount((c) => Math.max(0, c - 1)); })}
                        aria-label="Mark read"
                        className="text-moon-faint hover:text-aurora"
                      >
                        <Check size={14} />
                      </button>
                    )}
                    <button
                      onClick={() => remove(n.id)}
                      aria-label="Delete"
                      className="text-moon-faint hover:text-dawn-300"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Sheet>
    </>
  );
}
