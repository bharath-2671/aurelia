"use client";

import { forwardRef } from "react";

type Variant = "primary" | "ghost" | "soft";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
}

const base =
  "inline-flex items-center justify-center gap-2 rounded-pill px-6 py-3 " +
  "text-body font-medium transition-all duration-300 " +
  "focus-visible:outline-aurora disabled:opacity-50 disabled:cursor-not-allowed " +
  "active:scale-[0.98]";

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-dawn-400 to-dawn-300 text-night-900 shadow-lift " +
    "hover:shadow-glow hover:brightness-105",
  ghost:
    "border border-white/20 text-moon hover:bg-white/10",
  soft:
    "bg-white/10 text-moon hover:bg-white/15",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", loading, className = "", children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  )
);
Button.displayName = "Button";
