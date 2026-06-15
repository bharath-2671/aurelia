import { cn } from "@/lib/cn";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "glass" | "strong";
  interactive?: boolean;
  accent?: string | null;
}

/**
 * The base surface of Aurelia — a glass panel floating over the sky.
 * `accent` paints a soft left border / glow tint (used to color goals, habits,
 * notes by their chosen color).
 */
export function Card({
  variant = "glass",
  interactive = false,
  accent,
  className,
  style,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        variant === "strong" ? "glass-strong" : "glass",
        "p-5",
        interactive &&
          "cursor-pointer transition-all duration-300 hover:bg-white/12 hover:shadow-lift active:scale-[0.99]",
        className
      )}
      style={{
        ...(accent
          ? { borderLeft: `3px solid ${accent}`, boxShadow: `0 0 24px ${accent}22` }
          : {}),
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}
