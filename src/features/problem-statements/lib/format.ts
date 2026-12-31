/**
 * Problem Statement formatting helpers
 *
 * 📍 src/features/problem-statements/lib/format.ts
 *
 * Single source for deadline / date copy so every surface (card, table,
 * modal, detail, manage) describes the same statement the same way.
 */

import { formatShortDate } from "@/lib/datetime";

const DAY_MS = 1000 * 60 * 60 * 24;

/** Relative deadline copy: "Ends today", "3 days left", "4 Mar 2027", "Deadline passed". */
export function formatDeadline(deadline: string | null | undefined): string {
  if (!deadline) return "No deadline";
  const d = new Date(deadline);
  const diff = d.getTime() - Date.now();
  if (diff < 0) return "Deadline passed";
  const days = Math.ceil(diff / DAY_MS);
  if (days <= 1 && d.toDateString() === new Date().toDateString()) {
    return "Ends today";
  }
  if (days === 1) return "1 day left";
  if (days <= 7) return `${days} days left`;
  return formatShortDate(deadline);
}

/** Date and countdown: "Due 14 Jan 2027, 15 days left". */
export function formatDeadlineLong(
  deadline: string | null | undefined,
): string {
  if (!deadline) return "No deadline";
  const date = formatShortDate(deadline);
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff < 0) return `Deadline passed on ${date}`;
  const days = Math.ceil(diff / DAY_MS);
  return `Due ${date}, ${days > 7 ? `${days} days left` : formatDeadline(deadline).toLowerCase()}`;
}

/** Absolute date + time, e.g. "10 Nov 2026, 04:30 pm". */
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const time = new Date(iso).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${formatShortDate(iso)}, ${time}`;
}

/** Absolute date only, e.g. "10 Nov 2026". */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return formatShortDate(iso);
}

/**
 * Plain-text preview of a markdown description for cards and table rows,
 * so line-clamped previews don't show raw `##`, `**` or link syntax.
 */
export function markdownToPlainText(markdown: string | null | undefined) {
  if (!markdown) return "";
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
    .replace(/(\*\*|__|~~|\*|_)(.*?)\1/g, "$2")
    .replace(/\s+/g, " ")
    .trim();
}

/** Total learners engaged (trying + submitted). */
export function participantCount(
  counts: Record<string, number> | undefined,
): number {
  return (counts?.Trying ?? 0) + (counts?.Submitted ?? 0);
}

export function pluralize(count: number, singular: string, plural?: string) {
  return `${count} ${count === 1 ? singular : (plural ?? `${singular}s`)}`;
}
