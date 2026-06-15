"use client";

import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";

/** Consistent page title block with an optional trailing action. */
export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="mb-6 flex items-end justify-between gap-4 animate-fade-up">
      <div>
        <h1 className="font-display text-display-md leading-tight text-moon">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-body text-moon-muted">{subtitle}</p>
        )}
      </div>
      {action}
    </header>
  );
}

/** The primary "create" affordance, floating above the bottom nav. */
export function FloatingActionButton({
  onClick,
  label = "Add",
}: {
  onClick: () => void;
  label?: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="fixed bottom-28 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-dawn-400 to-dawn-300 text-night-900 shadow-lift transition-all duration-300 hover:shadow-glow hover:brightness-105 active:scale-95"
    >
      <Plus size={24} strokeWidth={2.5} />
    </button>
  );
}

/** Circular progress indicator for goals and water. 0–100. */
export function ProgressRing({
  value,
  size = 56,
  stroke = 5,
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = c - (clamped / 100) * c;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.12)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#ringGrad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s cubic-bezier(0.22,1,0.36,1)" }}
        />
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#B98AD9" />
            <stop offset="100%" stopColor="#5FE3C8" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute text-caption font-medium text-moon">{children}</span>
    </div>
  );
}

/** Small status pill (priority, category, streak). */
export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "high" | "medium" | "low" | "accent";
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: "bg-white/10 text-moon-muted",
    high: "bg-dawn-300/20 text-dawn-200",
    medium: "bg-dawn-400/20 text-dawn-200",
    low: "bg-white/8 text-moon-faint",
    accent: "bg-aurora/15 text-aurora",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill px-2.5 py-1 text-[0.7rem] font-medium",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
