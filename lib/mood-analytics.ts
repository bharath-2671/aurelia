import type { MoodLog } from "./database.types";

export interface TrendPoint {
  label: string;
  /** Average mood 1–5, or null if no data in this bucket. */
  avg: number | null;
  count: number;
}

export interface MoodSummary {
  average: number | null;
  totalLogs: number;
  /** Distribution: index 0..4 = mood 1..5 counts. */
  distribution: number[];
}

function avg(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
}

function localKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Overall summary across the given logs. */
export function summarize(logs: MoodLog[]): MoodSummary {
  const distribution = [0, 0, 0, 0, 0];
  for (const l of logs) distribution[l.mood - 1]++;
  return {
    average: avg(logs.map((l) => l.mood)),
    totalLogs: logs.length,
    distribution,
  };
}

/** Weekly view: last 7 days, one point per day. */
export function weeklyTrend(logs: MoodLog[], today = new Date()): TrendPoint[] {
  const byDay = new Map<string, number[]>();
  for (const l of logs) {
    if (!byDay.has(l.log_date)) byDay.set(l.log_date, []);
    byDay.get(l.log_date)!.push(l.mood);
  }
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const out: TrendPoint[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = localKey(d);
    const vals = byDay.get(key) ?? [];
    out.push({ label: days[d.getDay()], avg: avg(vals), count: vals.length });
  }
  return out;
}

/** Monthly view: last ~4 weeks, one point per week. */
export function monthlyTrend(logs: MoodLog[], today = new Date()): TrendPoint[] {
  const out: TrendPoint[] = [];
  for (let w = 3; w >= 0; w--) {
    const end = new Date(today);
    end.setDate(today.getDate() - w * 7);
    const start = new Date(end);
    start.setDate(end.getDate() - 6);
    const vals = logs
      .filter((l) => {
        const k = l.log_date;
        return k >= localKey(start) && k <= localKey(end);
      })
      .map((l) => l.mood);
    out.push({ label: `Wk ${4 - w}`, avg: avg(vals), count: vals.length });
  }
  return out;
}

/** Yearly view: last 12 months, one point per month. */
export function yearlyTrend(logs: MoodLog[], today = new Date()): TrendPoint[] {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const out: TrendPoint[] = [];
  for (let m = 11; m >= 0; m--) {
    const d = new Date(today.getFullYear(), today.getMonth() - m, 1);
    const prefix = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const vals = logs.filter((l) => l.log_date.startsWith(prefix)).map((l) => l.mood);
    out.push({ label: months[d.getMonth()], avg: avg(vals), count: vals.length });
  }
  return out;
}
