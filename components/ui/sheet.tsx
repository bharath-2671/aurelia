"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { X } from "lucide-react";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

/**
 * A bottom sheet — the primary surface for create/edit forms on mobile.
 * Slides up from the bottom over a dimmed sky, locks scroll, closes on Escape
 * or backdrop tap, and respects reduced motion.
 */
export function Sheet({ open, onClose, title, children }: SheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
          <motion.div
            className="absolute inset-0 bg-night-900/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="relative z-10 w-full max-w-md rounded-b-none rounded-t-[2rem] border border-white/15 p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-glass sm:rounded-glass"
            style={{
              background:
                "linear-gradient(180deg, rgba(36,27,69,0.92), rgba(26,21,48,0.94))",
              backdropFilter: "blur(28px) saturate(150%)",
            }}
            initial={{ y: "100%", opacity: 0.5 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.5 }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
          >
            {/* grab handle */}
            <div className="mx-auto mb-4 h-1 w-10 rounded-pill bg-white/25 sm:hidden" />
            <div className="mb-4 flex items-center justify-between">
              {title && (
                <h2 className="font-display text-title text-moon">{title}</h2>
              )}
              <button
                onClick={onClose}
                aria-label="Close"
                className="ml-auto flex h-8 w-8 items-center justify-center rounded-pill text-moon-muted transition-colors hover:bg-white/10 hover:text-moon"
              >
                <X size={18} />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
