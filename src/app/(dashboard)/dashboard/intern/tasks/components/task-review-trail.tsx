import { Check, Clock, type LucideIcon, Star } from "lucide-react";
import type { ReactNode } from "react";
import {
  formatDateWithTime,
  formatRating,
  type TInternTask,
} from "@/features/intern";
import { KarmaBadge } from "@/features/shared";
import { formatDays } from "../lib/task-format";

type Step = {
  icon: LucideIcon;
  title: string;
  date?: string;
  body?: ReactNode;
};

/** What happened to a task after it was submitted, oldest first. */
export function TaskReviewTrail({ task }: { task: TInternTask }) {
  if (!task.submitted_at) return null;

  const { appraisal } = task;
  const steps: Step[] = [
    {
      icon: Check,
      title: "Submitted",
      date: formatDateWithTime(task.submitted_at),
      body: (task.days_late > 0 || task.late_reason) && (
        <>
          {task.days_late > 0 && (
            <p className="text-destructive">
              {formatDays(task.days_late)} late
            </p>
          )}
          {task.late_reason && <p>Reason for the delay: {task.late_reason}</p>}
        </>
      ),
    },
  ];

  if (task.days_late > 0 && task.late_reason_status) {
    steps.push({
      icon: Clock,
      title: "Delay decision",
      body:
        task.late_reason_status === "ACCEPTED"
          ? "Accepted, no karma taken off"
          : "Not accepted, karma is reduced",
    });
  }

  if (appraisal) {
    steps.push({
      icon: Star,
      title: "Appraised",
      date: formatDateWithTime(appraisal.appraised_at),
      body: (
        <>
          <p className="flex flex-wrap items-center gap-1.5">
            {formatRating(appraisal.rating)}
            <KarmaBadge karma={appraisal.karma} />
            {appraisal.late_cut > 0 && `${appraisal.late_cut}% taken off`}
          </p>
          {appraisal.is_adjusted && appraisal.adjustment_reason && (
            <p>Why it was changed: {appraisal.adjustment_reason}</p>
          )}
        </>
      ),
    });
  }

  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold text-foreground">Review trail</h3>
      <ol>
        {steps.map(({ icon: Icon, title, date, body }) => (
          <li
            key={title}
            className="relative flex gap-3 pb-4 before:absolute before:bottom-0 before:left-4 before:top-8 before:w-px before:bg-border last:pb-0 last:before:hidden"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 text-sm text-muted-foreground wrap-anywhere">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className="font-semibold text-foreground">{title}</p>
                {date && <p className="text-xs">{date}</p>}
              </div>
              {body}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
