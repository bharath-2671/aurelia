import { cn } from "@/lib/cn";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Aurelia never shows a blank screen. When a space has no data yet, it shows
 * an invitation — a soft glowing glyph, a warm line, and a way to begin.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-[50vh] flex-col items-center justify-center px-6 text-center animate-fade-up",
        className
      )}
    >
      {/* Soft haloed glyph */}
      <div className="relative mb-6">
        <div className="absolute inset-0 -z-10 rounded-full bg-dawn-300/30 blur-2xl animate-drift" />
        <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/15 bg-white/8 backdrop-blur">
          <Icon size={32} className="text-dawn-200" strokeWidth={1.5} />
        </div>
      </div>

      <h2 className="font-display text-title text-moon">{title}</h2>
      <p className="mt-2 max-w-xs text-body text-moon-muted">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
