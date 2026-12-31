import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_LABELS } from "../lib/labels";
import type { SubmissionStatus } from "../schemas";

/** Where a submission is: draft, in review, then the decision. */
export function StatusSteps({ status }: { status: SubmissionStatus }) {
  const current =
    status === "DRAFT"
      ? 0
      : status === "SUBMITTED" || status === "RESUBMITTED"
        ? 1
        : 2;
  const steps = [
    { label: "Draft", hint: "You're writing it" },
    { label: "In review", hint: "A reviewer is checking it" },
    {
      label: current === 2 ? STATUS_LABELS[status] : "Decision",
      hint:
        status === "CHANGES_REQUESTED" || status === "REJECTED"
          ? "Edit it, then submit again"
          : status === "REVOKED"
            ? "This is final"
            : "The points are yours",
    },
  ];

  return (
    <ol className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center">
      {steps.map(({ label, hint }, index) => {
        const isDone =
          index < current || (index === current && status === "APPROVED");
        return (
          <li
            key={label}
            aria-current={index === current ? "step" : undefined}
            className="flex flex-1 items-center gap-3"
          >
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                isDone
                  ? "bg-success/10 text-success"
                  : index !== current
                    ? "bg-muted text-muted-foreground"
                    : status === "CHANGES_REQUESTED"
                      ? "bg-warning/10 text-warning"
                      : current === 2
                        ? "bg-destructive/10 text-destructive"
                        : "bg-brand-blue text-on-brand",
              )}
            >
              {isDone ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                index + 1
              )}
            </span>
            <div className="min-w-0">
              <p
                className={cn(
                  "text-sm font-semibold",
                  index > current && "text-muted-foreground",
                )}
              >
                {label}
                {isDone && <span className="sr-only"> (done)</span>}
              </p>
              {index === current && (
                <p className="text-xs text-muted-foreground">{hint}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
