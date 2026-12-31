import { formatDateOnly, type TInternTask } from "@/features/intern";

/** "LOW" → "Low" */
export function formatLevel(level: string): string {
  return level.charAt(0) + level.slice(1).toLowerCase();
}

/** Deadlines may arrive as a date or a datetime. */
export function formatDeadline(deadline: string): string {
  return formatDateOnly(deadline.slice(0, 10));
}

export function formatDue(task: TInternTask): string | null {
  return task.deadline ? `Due ${formatDeadline(task.deadline)}` : null;
}

export function formatDays(days: number): string {
  return `${days} ${days === 1 ? "day" : "days"}`;
}
