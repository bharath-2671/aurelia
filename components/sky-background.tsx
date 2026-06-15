"use client";

import { useEffect, useMemo, useState } from "react";
import { phaseForHour, stopsForPhase, type SkyPhase } from "@/lib/sky";

/**
 * Renders the living sky behind everything. Updates the CSS gradient variables
 * to match the user's local time, and floats a field of soft particles.
 * Respects prefers-reduced-motion (handled globally in globals.css).
 *
 * `override` lets a user pin a phase via her profile (sky_override).
 */
export function SkyBackground({ override }: { override?: SkyPhase | null }) {
  const [phase, setPhase] = useState<SkyPhase>("dawn");

  useEffect(() => {
    const apply = () => {
      const p = override ?? phaseForHour(new Date().getHours());
      setPhase(p);
      const stops = stopsForPhase(p);
      const root = document.documentElement;
      root.style.setProperty("--sky-top", stops.top);
      root.style.setProperty("--sky-mid", stops.mid);
      root.style.setProperty("--sky-horizon", stops.horizon);
    };
    apply();
    // Re-check every 5 minutes so the sky drifts as her day goes on.
    const id = window.setInterval(apply, 5 * 60 * 1000);
    return () => window.clearInterval(id);
  }, [override]);

  // Deterministic-ish particle field (generated once on mount).
  const particles = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 1 + Math.random() * 2.5,
        delay: Math.random() * 6,
        duration: 5 + Math.random() * 6,
        opacity: 0.2 + Math.random() * 0.5,
      })),
    []
  );

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      data-sky-phase={phase}
    >
      {/* A soft aurora glow that sits low on the horizon */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 opacity-40 blur-3xl"
        style={{
          background:
            "radial-gradient(60% 80% at 50% 100%, rgba(95,227,200,0.25), transparent 70%)",
        }}
      />
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full bg-white animate-drift"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            boxShadow: "0 0 6px rgba(255,255,255,0.6)",
          }}
        />
      ))}
    </div>
  );
}
