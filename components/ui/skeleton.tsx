import { cn } from "@/lib/cn";

/** A single shimmering placeholder block. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("shimmer rounded-glass", className)} />;
}

/** A card-shaped skeleton, used in lists while data loads. */
export function SkeletonCard() {
  return (
    <div className="glass space-y-3 p-5">
      <Skeleton className="h-5 w-2/3 rounded-md" />
      <Skeleton className="h-3 w-full rounded-md" />
      <Skeleton className="h-3 w-4/5 rounded-md" />
    </div>
  );
}

/** A list of skeleton cards. */
export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

/** A quiet centered spinner for full-page loading. */
export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-dawn-200 border-t-transparent" />
      {label && <p className="text-caption text-moon-muted">{label}</p>}
    </div>
  );
}
