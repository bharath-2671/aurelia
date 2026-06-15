"use client";

import type { TrendPoint } from "@/lib/mood-analytics";

/**
 * A soft line chart of average mood over time buckets. Renders as SVG with the
 * dawn→aurora gradient. Empty buckets simply break the line (gap), so sparse
 * data still reads honestly.
 */
export function MoodChart({ points }: { points: TrendPoint[] }) {
  const w = 320;
  const h = 140;
  const padX = 16;
  const padY = 16;
  const innerW = w - padX * 2;
  const innerH = h - padY * 2;

  const x = (i: number) => padX + (innerW * i) / Math.max(1, points.length - 1);
  // mood 1..5 → y (inverted)
  const y = (v: number) => padY + innerH - ((v - 1) / 4) * innerH;

  // Build path, breaking on null buckets.
  let d = "";
  points.forEach((p, i) => {
    if (p.avg == null) {
      d += " ";
      return;
    }
    const cmd = d.trim().endsWith("") && (i === 0 || points[i - 1].avg == null) ? "M" : "L";
    d += `${cmd}${x(i)},${y(p.avg)} `;
  });

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Mood trend">
      <defs>
        <linearGradient id="moodLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#B98AD9" />
          <stop offset="100%" stopColor="#5FE3C8" />
        </linearGradient>
      </defs>

      {/* gridlines for moods 1,3,5 */}
      {[1, 3, 5].map((m) => (
        <line
          key={m}
          x1={padX}
          x2={w - padX}
          y1={y(m)}
          y2={y(m)}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={1}
        />
      ))}

      {d.trim() && (
        <path
          d={d.trim()}
          fill="none"
          stroke="url(#moodLine)"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {points.map((p, i) =>
        p.avg != null ? (
          <circle key={i} cx={x(i)} cy={y(p.avg)} r={3.5} fill="#FBF7FF" />
        ) : null
      )}

      {points.map((p, i) => (
        <text
          key={`l${i}`}
          x={x(i)}
          y={h - 2}
          textAnchor="middle"
          className="fill-moon-faint"
          style={{ fontSize: "8px" }}
        >
          {p.label}
        </text>
      ))}
    </svg>
  );
}
