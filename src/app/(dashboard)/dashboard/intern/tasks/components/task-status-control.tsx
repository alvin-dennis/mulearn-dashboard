"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatTaskStatus, type TInternTask } from "@/features/intern";

export const EDITABLE_STATUSES: TInternTask["status"][] = [
  "IN_PROGRESS",
  "ON_HOLD",
  "WAITING_FOR_REVIEW",
  "COMPLETED",
];

/** The status select, for tasks that aren't submitted yet. */
export function TaskStatusControl({
  task,
  onStatusChange,
  disabled,
}: {
  task: TInternTask;
  onStatusChange: (task: TInternTask, status: TInternTask["status"]) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor="task-status">Status</Label>
      <Select
        value={EDITABLE_STATUSES.includes(task.status) ? task.status : ""}
        onValueChange={(v) =>
          v && onStatusChange(task, v as TInternTask["status"])
        }
        disabled={disabled}
      >
        <SelectTrigger id="task-status" className="w-full">
          <SelectValue placeholder={formatTaskStatus(task.status)} />
        </SelectTrigger>
        <SelectContent position="popper" side="bottom" avoidCollisions={false}>
          {EDITABLE_STATUSES.map((status) => (
            <SelectItem key={status} value={status}>
              {formatTaskStatus(status)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
