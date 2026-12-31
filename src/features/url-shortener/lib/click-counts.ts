import { formatShortDate } from "@/lib/datetime";

export interface ClickCount {
  name: string;
  clicks: number;
  /** Share of all the clicks in the list, e.g. "33.0%". */
  share: string;
}

/** A name-to-clicks record as a list, most clicks first. */
export function toCounts(record: Record<string, number>): ClickCount[] {
  const total = Object.values(record).reduce((sum, clicks) => sum + clicks, 0);
  return Object.entries(record)
    .sort(([, a], [, b]) => b - a)
    .map(([name, clicks]) => ({
      name: name || "Unknown",
      clicks,
      share: `${total ? ((clicks / total) * 100).toFixed(1) : "0.0"}%`,
    }));
}

/** Clicks per day, oldest first. The API sends one entry per click. */
export function toDailyClicks(entries: [string, number][]) {
  const days = new Map<string, number>();
  const inOrder = [...entries].sort(([a], [b]) => a.localeCompare(b));
  for (const [time, clicks] of inOrder) {
    const day = formatShortDate(time);
    days.set(day, (days.get(day) ?? 0) + clicks);
  }
  return [...days].map(([day, clicks]) => ({ day, clicks }));
}
