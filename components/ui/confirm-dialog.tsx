"use client";

import { Sheet } from "./sheet";
import { Button } from "./button";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  pending?: boolean;
}

/**
 * Confirmation for destructive actions (deletes). Reuses the Sheet surface so
 * the experience stays consistent. Copy should name what's removed and be calm,
 * never alarming.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
  pending,
}: ConfirmDialogProps) {
  return (
    <Sheet open={open} onClose={onCancel} title={title}>
      <p className="text-body text-moon-muted">{description}</p>
      <div className="mt-6 flex gap-3">
        <Button variant="ghost" onClick={onCancel} className="flex-1">
          Keep it
        </Button>
        <Button
          onClick={onConfirm}
          loading={pending}
          className="flex-1 !bg-gradient-to-r !from-dawn-300 !to-dawn-400"
        >
          {confirmLabel}
        </Button>
      </div>
    </Sheet>
  );
}
