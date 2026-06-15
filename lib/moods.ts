/**
 * The shared mood scale. Used by the journal, the mood tracker, and the daily
 * view so the same feeling always looks the same across Aurelia.
 * 1 = lowest, 5 = brightest.
 */
export interface MoodMeta {
  value: number;
  emoji: string;
  label: string;
  color: string;
}

export const MOODS: MoodMeta[] = [
  { value: 1, emoji: "🌧️", label: "Heavy", color: "#7C5BC9" },
  { value: 2, emoji: "🌥️", label: "Low", color: "#9B7FD0" },
  { value: 3, emoji: "🌤️", label: "Okay", color: "#B98AD9" },
  { value: 4, emoji: "🌸", label: "Good", color: "#F3A6C0" },
  { value: 5, emoji: "✨", label: "Radiant", color: "#FFC9A3" },
];

export function moodMeta(value: number | null | undefined): MoodMeta | null {
  if (value == null) return null;
  return MOODS.find((m) => m.value === value) ?? null;
}
