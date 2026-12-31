import { cn } from "@/lib/utils";
import type { ContentStatus } from "../schemas";

const STATUS_CLASSES: Record<ContentStatus, string> = {
  upcoming: "app-status-applied",
  ongoing: "app-status-accepted",
  completed: "ig-status-cancelled",
};

export function ContentStatusBadge({
  status,
  className,
}: {
  status: ContentStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
        STATUS_CLASSES[status],
        className,
      )}
    >
      {status}
    </span>
  );
}
