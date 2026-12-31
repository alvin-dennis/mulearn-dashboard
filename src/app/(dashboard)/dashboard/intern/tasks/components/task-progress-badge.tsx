import { Badge } from "@/components/ui/badge";
import {
  formatRating,
  getTaskState,
  type TInternTask,
  type TTaskState,
} from "@/features/intern";
import { cn } from "@/lib/utils";

const BLUE =
  "bg-brand-blue/10 text-brand-blue shadow-none hover:bg-brand-blue/10";
const RED =
  "border-destructive/20 bg-destructive/10 text-destructive shadow-none hover:bg-destructive/10";

type BadgeStyle = {
  label: string;
  variant?: "secondary" | "warning" | "success";
  className?: string;
};

const STATES: Record<TTaskState, BadgeStyle> = {
  NOT_STARTED: { label: "Not started", variant: "secondary" },
  IN_PROGRESS: { label: "In progress", className: BLUE },
  ON_HOLD: { label: "On hold", variant: "warning" },
  OVERDUE: { label: "Overdue", className: RED },
  WAITING_FOR_LEAD: { label: "With your Lead", variant: "warning" },
  RETURNED: { label: "Returned by the Appraiser", className: RED },
  WAITING_FOR_APPRAISAL: { label: "With the Appraiser", variant: "warning" },
  APPRAISED: { label: "Appraised", variant: "success" },
  VERIFIED: { label: "Verified", variant: "success" },
};

/** Where a task is. Appraised tasks show the rating they got. */
export function TaskProgressBadge({ task }: { task: TInternTask }) {
  const state = getTaskState(task);
  const { label, variant, className } = STATES[state];
  // The server asks for a late reason once the deadline has passed.
  const isPastDeadline = task.late_reason_required && state !== "OVERDUE";

  return (
    <>
      <Badge variant={variant} className={cn(className)}>
        {state === "APPRAISED" && task.appraisal
          ? formatRating(task.appraisal.rating)
          : label}
      </Badge>
      {isPastDeadline && <Badge className={RED}>Overdue</Badge>}
    </>
  );
}
