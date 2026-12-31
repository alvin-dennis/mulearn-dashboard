import { formatShortDate, formatTime } from "@/lib/datetime";

/** "15 Nov 2026 · 2:30 pm – 3:30 pm" */
export function formatSessionRange(
  startIso?: string | null,
  endIso?: string | null,
): string {
  const start = formatTime(startIso);
  if (!start) return "Time not set yet";
  const end = formatTime(endIso);
  return `${formatShortDate(startIso)} · ${start}${end ? ` – ${end}` : ""}`;
}
