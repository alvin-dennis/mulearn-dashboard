"use client";

import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { ApiError } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  ChoiceGroup,
  isSubmittedStatus,
  TIMESHEET_TASK_STATUS_OPTIONS,
  type TInternTaskStatus,
  type TTimesheetPrefillTask,
  useSubmitTimesheet,
} from "@/features/intern";
import { formatDay } from "../lib/timesheet-days";

const DESCRIPTION_MIN = 30;
const DESCRIPTION_MAX = 2000;
const NOTE_MAX = 1000;

/** The hours field, so "Log it" can move focus to the form. */
export const HOURS_FIELD_ID = "timesheet-hours";

type TTaskRow = {
  key: number;
  task_id: string;
  status: TInternTaskStatus;
  remark: string;
};

interface TimesheetFormProps {
  /** Today and yesterday, without the days already sent. Never empty. */
  availableDates: string[];
  entryDate: string;
  onEntryDateChange: (date: string) => void;
  today: string;
  tasks: TTimesheetPrefillTask[];
  /** The server already has a timesheet for that date. */
  onDuplicate: () => void;
}

export function TimesheetForm({
  availableDates,
  entryDate,
  onEntryDateChange,
  today,
  tasks,
  onDuplicate,
}: TimesheetFormProps) {
  const submitMutation = useSubmitTimesheet();
  const [hours, setHours] = useState("");
  const [description, setDescription] = useState("");
  const [blockers, setBlockers] = useState("");
  const [endOfDayNote, setEndOfDayNote] = useState("");
  const [taskRows, setTaskRows] = useState<TTaskRow[]>([]);
  const [nextRowKey, setNextRowKey] = useState(0);
  const [hasTried, setHasTried] = useState(false);

  const usedTaskIds = new Set(taskRows.map((r) => r.task_id).filter(Boolean));

  const addTaskRow = () => {
    setTaskRows((rows) => [
      ...rows,
      { key: nextRowKey, task_id: "", status: "IN_PROGRESS", remark: "" },
    ]);
    setNextRowKey((k) => k + 1);
  };
  const updateTaskRow = (key: number, patch: Partial<TTaskRow>) =>
    setTaskRows((rows) =>
      rows.map((r) => (r.key === key ? { ...r, ...patch } : r)),
    );

  // ── Validation ─────────────────────────────────────────────
  const hoursNum = Number(hours);
  const trimmedDescription = description.trim();
  const hoursError =
    hoursNum > 0 && hoursNum <= 24
      ? null
      : "Hours must be greater than 0 and at most 24.";
  const descriptionError =
    trimmedDescription.length < DESCRIPTION_MIN
      ? `Write at least ${DESCRIPTION_MIN} characters.`
      : null;
  const hasEmptyRow = taskRows.some((r) => !r.task_id);

  const resetForm = () => {
    setHours("");
    setDescription("");
    setBlockers("");
    setEndOfDayNote("");
    setTaskRows([]);
    setHasTried(false);
    onEntryDateChange("");
  };

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    setHasTried(true);
    if (hoursError || descriptionError || hasEmptyRow) return;

    submitMutation.mutate(
      {
        entry_date: entryDate,
        hours: hoursNum,
        description: trimmedDescription,
        blockers: blockers.trim() || null,
        end_of_day_note: endOfDayNote.trim() || null,
        task:
          taskRows.length > 0
            ? taskRows.map((r) => ({
                task_id: r.task_id,
                status: r.status,
                ...(r.remark.trim() ? { remark: r.remark.trim() } : {}),
              }))
            : undefined,
      },
      {
        onSuccess: resetForm,
        onError: (error) => {
          if (error instanceof ApiError && error.status === 409) {
            toast.error(
              `A timesheet for ${formatDay(entryDate)} already exists.`,
            );
            onDuplicate();
          }
        },
      },
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-2xl border border-border bg-card p-4 sm:p-5"
    >
      <h2 className="font-display text-lg font-bold text-foreground">
        Submit Progress
      </h2>

      <ChoiceGroup
        legend="Day"
        isLegendHidden
        className="sm:grid-cols-2"
        value={entryDate}
        onChange={onEntryDateChange}
        options={[...availableDates].sort().map((date) => ({
          value: date,
          label: `${date === today ? "Today" : "Yesterday"}, ${formatDay(date, { day: "numeric", month: "short" })}`,
        }))}
      />

      <div className="space-y-2">
        <Label htmlFor={HOURS_FIELD_ID}>Hours worked (up to 24)</Label>
        <Input
          id={HOURS_FIELD_ID}
          type="number"
          inputMode="decimal"
          min="0.25"
          max="24"
          step="0.25"
          placeholder="e.g. 4.5"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          aria-invalid={hasTried && Boolean(hoursError)}
          aria-describedby={
            hasTried && hoursError ? "timesheet-hours-error" : undefined
          }
        />
        {hasTried && hoursError && (
          <FieldError id="timesheet-hours-error">{hoursError}</FieldError>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="timesheet-description">Daily Achievement Log</Label>
        <Textarea
          id="timesheet-description"
          rows={4}
          placeholder="What did you work on?"
          value={description}
          maxLength={DESCRIPTION_MAX}
          onChange={(e) => setDescription(e.target.value)}
          aria-invalid={hasTried && Boolean(descriptionError)}
          aria-describedby="timesheet-description-hint"
        />
        <div
          id="timesheet-description-hint"
          className="flex justify-between gap-3 text-xs text-muted-foreground"
        >
          {hasTried && descriptionError ? (
            <FieldError>{descriptionError}</FieldError>
          ) : (
            <span>At least {DESCRIPTION_MIN} characters</span>
          )}
          <span className="tabular-nums">
            {trimmedDescription.length}/{DESCRIPTION_MAX}
          </span>
        </div>
      </div>

      <section aria-label="Task updates" className="space-y-3">
        <h3 className="font-display text-base font-bold text-foreground">
          Task Updates (Optional)
        </h3>
        {tasks.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No open tasks assigned to you.
          </p>
        )}
        {taskRows.map((row) => (
          <TaskRow
            key={row.key}
            row={row}
            tasks={tasks}
            usedTaskIds={usedTaskIds}
            hasError={hasTried && !row.task_id}
            onChange={(patch) => updateTaskRow(row.key, patch)}
            onRemove={() =>
              setTaskRows((rows) => rows.filter((r) => r.key !== row.key))
            }
          />
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addTaskRow}
          disabled={taskRows.length >= tasks.length}
        >
          Add Task
        </Button>
      </section>

      <div className="space-y-2">
        <Label htmlFor="timesheet-blockers">
          Blockers Encountered (Optional)
        </Label>
        <Textarea
          id="timesheet-blockers"
          rows={2}
          placeholder="Is anything holding you back?"
          value={blockers}
          maxLength={NOTE_MAX}
          onChange={(e) => setBlockers(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="timesheet-note">End of Day Note (Optional)</Label>
        <Textarea
          id="timesheet-note"
          rows={2}
          placeholder="Plans for tomorrow, wins, anything else"
          value={endOfDayNote}
          maxLength={NOTE_MAX}
          onChange={(e) => setEndOfDayNote(e.target.value)}
        />
      </div>

      <Button type="submit" disabled={submitMutation.isPending}>
        {submitMutation.isPending ? "Submitting…" : "Submit timesheet"}
      </Button>
    </form>
  );
}

function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="text-sm text-destructive">
      {children}
    </p>
  );
}

function TaskRow({
  row,
  tasks,
  usedTaskIds,
  hasError,
  onChange,
  onRemove,
}: {
  row: TTaskRow;
  tasks: TTimesheetPrefillTask[];
  usedTaskIds: Set<string>;
  hasError: boolean;
  onChange: (patch: Partial<TTaskRow>) => void;
  onRemove: () => void;
}) {
  const id = `timesheet-task-${row.key}`;
  const selectedTask = tasks.find((t) => t.task_id === row.task_id);
  // The server keeps a submitted task's status.
  const isSubmitted = !!selectedTask && isSubmittedStatus(selectedTask.status);

  const pickTask = (taskId: string) => {
    const picked = tasks.find((t) => t.task_id === taskId);
    // A row left on a submitted status is reset, unless the picked task
    // allows it.
    onChange({
      task_id: taskId,
      status:
        picked && isSubmittedStatus(picked.status)
          ? picked.status
          : isSubmittedStatus(row.status)
            ? "IN_PROGRESS"
            : row.status,
    });
  };

  return (
    <div className="space-y-3 rounded-xl border border-border p-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${id}-task`}>Task</Label>
          <Select value={row.task_id} onValueChange={pickTask}>
            <SelectTrigger
              id={`${id}-task`}
              className="w-full"
              aria-invalid={hasError}
              aria-describedby={hasError ? `${id}-error` : undefined}
            >
              <SelectValue placeholder="Pick a task" />
            </SelectTrigger>
            <SelectContent
              position="popper"
              side="bottom"
              avoidCollisions={false}
            >
              {tasks.map((task) => (
                <SelectItem
                  key={task.task_id}
                  value={task.task_id}
                  disabled={
                    task.task_id !== row.task_id &&
                    usedTaskIds.has(task.task_id)
                  }
                >
                  {task.title}
                  {task.is_overdue && (
                    <span className="text-destructive">Overdue</span>
                  )}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${id}-status`}>Status</Label>
          <Select
            value={row.status}
            disabled={isSubmitted}
            onValueChange={(value) =>
              onChange({ status: value as TInternTaskStatus })
            }
          >
            <SelectTrigger id={`${id}-status`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              position="popper"
              side="bottom"
              avoidCollisions={false}
            >
              {TIMESHEET_TASK_STATUS_OPTIONS.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  disabled={
                    isSubmittedStatus(option.value) &&
                    !selectedTask?.output_link
                  }
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${id}-remark`}>Remark (optional)</Label>
          <Input
            id={`${id}-remark`}
            value={row.remark}
            onChange={(e) => onChange({ remark: e.target.value })}
          />
        </div>
      </div>
      {hasError && (
        <FieldError id={`${id}-error`}>
          Pick a task, or remove this row.
        </FieldError>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          {isSubmitted
            ? "Already submitted, so its status can't change here."
            : selectedTask && !selectedTask.output_link
              ? "Submit this task on the Tasks page to mark it completed."
              : ""}
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onRemove}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          Remove task
        </Button>
      </div>
    </div>
  );
}
