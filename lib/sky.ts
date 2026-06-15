/**
 * The living sky. Maps the user's local hour to a set of gradient stops so the
 * background drifts from night → dawn → day → dusk through the day. This is
 * Aurelia's signature: her universe quietly changes with her own time.
 */

export type SkyPhase = "night" | "dawn" | "day" | "dusk";

export interface SkyStops {
  top: string;
  mid: string;
  horizon: string;
}

const PALETTES: Record<SkyPhase, SkyStops> = {
  // Deep indigo-plum, cool — late night / very early morning
  night: { top: "#120E26", mid: "#241B45", horizon: "#43306E" },
  // The hero state: indigo dissolving into warm first light
  dawn: { top: "#1A1530", mid: "#43306E", horizon: "#FFC9A3" },
  // Brighter, airier, violet to warm cream
  day: { top: "#2E2257", mid: "#7C5BC9", horizon: "#FFE8D2" },
  // Rose and amber settling back toward night
  dusk: { top: "#1E1738", mid: "#5B3E7E", horizon: "#F3A6C0" },
};

export function phaseForHour(hour: number): SkyPhase {
  if (hour >= 5 && hour < 8) return "dawn";
  if (hour >= 8 && hour < 17) return "day";
  if (hour >= 17 && hour < 20) return "dusk";
  return "night";
}

export function stopsForPhase(phase: SkyPhase): SkyStops {
  return PALETTES[phase];
}

/** A warm, time-aware greeting line. */
export function greetingForHour(hour: number, name?: string | null): string {
  const who = name ? `, ${name}` : "";
  if (hour >= 5 && hour < 12) return `Good morning${who}`;
  if (hour >= 12 && hour < 17) return `Good afternoon${who}`;
  if (hour >= 17 && hour < 21) return `Good evening${who}`;
  return `Still up${who}?`;
}
