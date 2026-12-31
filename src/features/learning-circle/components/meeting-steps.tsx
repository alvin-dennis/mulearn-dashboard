/**
 * Meeting Steps
 *
 * 📍 src/features/learning-circle/components/meeting-steps.tsx
 *
 * RSVP, join, your report, meeting report: which one is next and when it opens.
 */

import { Check } from "lucide-react";
import { formatDateTime } from "@/lib/datetime";
import { cn } from "@/lib/utils";

interface MeetingStepsProps {
  startsAt: Date;
  endsAt: Date;
  isStarted: boolean;
  isEnded: boolean;
  isRsvpd: boolean;
  hasJoined: boolean;
  hasReported: boolean;
  /** Everyone on the list, whether they have joined yet or not. */
  goingCount: number;
}

export function MeetingSteps({
  startsAt,
  endsAt,
  isStarted,
  isEnded,
  isRsvpd,
  hasJoined,
  hasReported,
  goingCount,
}: MeetingStepsProps) {
  const steps = [
    {
      label: "RSVP",
      hint: `${goingCount.toLocaleString()} going`,
      isDone: isRsvpd || hasJoined,
      isOpen: !isStarted && !isEnded,
    },
    {
      label: "Join with code",
      hint: hasJoined
        ? "You joined"
        : isEnded
          ? "Closed"
          : isStarted
            ? "Open now"
            : `Opens ${formatDateTime(startsAt.toISOString())}`,
      isDone: hasJoined,
      isOpen: !isEnded,
    },
    {
      label: "Your report",
      hint: hasReported
        ? "Submitted"
        : !isEnded
          ? `Opens ${formatDateTime(endsAt.toISOString())}`
          : hasJoined
            ? "Open now"
            : "Only for people who joined",
      isDone: hasReported,
      isOpen: !isEnded || hasJoined,
    },
    {
      label: "Meeting report",
      hint: "By the lead",
      isDone: false,
      isOpen: true,
    },
  ];
  const current = steps.findIndex((step) => !step.isDone && step.isOpen);

  return (
    <ol className="flex flex-col sm:flex-row">
      {steps.map(({ label, hint, isDone }, index) => {
        const isCurrent = index === current;
        return (
          <li
            key={label}
            aria-current={isCurrent ? "step" : undefined}
            className="relative flex flex-1 items-start gap-3 pb-4 last:pb-0 sm:flex-col sm:items-center sm:gap-2 sm:pb-0 sm:text-center"
          >
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute top-10 bottom-0 left-5 w-px bg-border sm:top-5 sm:right-[calc(-50%+1.25rem)] sm:bottom-auto sm:left-[calc(50%+1.25rem)] sm:h-px sm:w-auto"
              />
            )}
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                isDone
                  ? "bg-success/10 text-success"
                  : isCurrent
                    ? "bg-brand-blue text-on-brand"
                    : "border border-border bg-card text-muted-foreground",
              )}
            >
              {isDone ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                `0${index + 1}`
              )}
            </span>
            <div className="min-w-0 sm:px-2">
              <p
                className={cn(
                  "text-sm font-semibold",
                  isDone || isCurrent
                    ? "text-foreground"
                    : "text-muted-foreground",
                )}
              >
                {label}
                {isDone && <span className="sr-only"> (done)</span>}
              </p>
              <p className="text-xs text-muted-foreground">{hint}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
