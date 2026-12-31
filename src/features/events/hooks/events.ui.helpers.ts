import { formatShortDate } from "@/lib/datetime";
import type { EventLog } from "../types";

export function buildGoogleMapEmbedUrl(mapQuery: string): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=13&output=embed`;
}

export function formatEventTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatEventDate(iso: string): string {
  return formatShortDate(iso);
}

/** "15 Nov 2026, 2:30 pm", or "Not set" for a missing or unreadable date. */
export function formatEventDateTime(iso?: string | null): string {
  if (!iso || Number.isNaN(new Date(iso).getTime())) return "Not set";
  return `${formatShortDate(iso)}, ${formatEventTime(iso)}`;
}

export function formatEventDateRange(startIso: string, endIso: string): string {
  const start = formatShortDate(startIso);
  const end = formatShortDate(endIso);
  return start === end ? start : `${start} – ${end}`;
}

export function organizerTypeLabel(type?: string): string {
  if (!type) return "";
  return type.replace(/_/g, " ");
}

export function countdownLabel(
  deadline: string | null,
  nowTs: number,
): { label: string; urgent: boolean } | null {
  if (!deadline) return null;
  const target = new Date(deadline).getTime();
  const diff = target - nowTs;
  if (diff <= 0) return { label: "Registration closed", urgent: true };

  const totalMinutes = Math.floor(diff / (1000 * 60));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return {
      label: `Registration closes in ${days}d ${hours}h ${minutes}m`,
      urgent: days < 3,
    };
  }

  return {
    label: `Registration closes in ${hours}h ${minutes}m`,
    urgent: true,
  };
}

export function historyTimestamp(entry: EventLog): string {
  return entry.timestamp ?? entry.edited_at ?? new Date().toISOString();
}

export function historyAction(entry: EventLog): string {
  if (entry.action) {
    // New EventLog rows are EVENT_CREATED-style; older rows are lower-case.
    return entry.action.toLowerCase().replace(/_/g, " ");
  }
  if (entry.changed_fields) {
    return "edited";
  }
  return "updated";
}

export function historyTarget(entry: EventLog): string | null {
  if (entry.target_name && entry.target_type) {
    return `${entry.target_type.replace(/_/g, " ")} · ${entry.target_name}`;
  }
  if (entry.target_name) {
    return entry.target_name;
  }
  if (entry.target_type) {
    return entry.target_type.replace(/_/g, " ");
  }
  return null;
}
