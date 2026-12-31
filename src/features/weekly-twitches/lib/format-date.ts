import { formatShortDate } from "@/lib/datetime";

/**
 * "15 Nov 2026". Office hours dates can arrive as DD/MM/YYYY, which `Date`
 * can't read. Anything unreadable is shown as it came.
 */
export function formatContentDate(date?: string | null): string {
  if (!date) return "—";
  const [day, month, year] = date.split("/");
  const iso = year ? `${year}-${month}-${day}` : date;
  const formatted = formatShortDate(iso);
  return formatted === "—" ? date : formatted;
}
