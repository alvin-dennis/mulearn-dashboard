import { Clock, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatEventDateTime } from "../hooks";
import type { LinkedTask } from "../types";

interface EventTasksSectionProps {
  tasks: LinkedTask[];
}

export function EventTasksSection({ tasks }: EventTasksSectionProps) {
  if (!tasks || tasks.length === 0) return null;

  return (
    <div className="rounded-2xl border border-border bg-card">
      <div className="flex items-center gap-2.5 px-5 py-4">
        <div className="flex size-9 items-center justify-center rounded-xl bg-brand-blue/10">
          <Zap className="size-4 text-brand-blue" />
        </div>
        <h2 className="text-base font-bold text-foreground">
          Earn Karma at This Event
        </h2>
      </div>
      <div className="px-5 pb-5 pt-0 space-y-3">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="space-y-2 rounded-xl border border-border bg-muted/40 p-4"
          >
            {/* Row 1: hashtag + karma */}
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-blue/10 px-2.5 py-1 text-xs text-brand-blue">
                #{task.hashtag}
              </span>
              <span className="rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-bold text-success">
                +{task.karma} karma
              </span>
            </div>

            {/* Row 2: task name */}
            <p
              className={cn(
                "text-sm font-medium",
                task.active
                  ? "text-foreground"
                  : "text-muted-foreground line-through",
              )}
            >
              {task.title}
            </p>

            {/* Row 3: IG + bonus */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {task.ig?.name}
              </span>
              {task.bonus_time && task.active ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-warning/15 px-2 py-0.5 text-xs font-semibold text-warning">
                  <Clock className="size-3" />+{task.bonus_karma} before{" "}
                  {formatEventDateTime(task.bonus_time)}
                </span>
              ) : null}
              {!task.active && (
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  Closed
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
