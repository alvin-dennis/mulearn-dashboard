"use client";

import { type ReactNode, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSubmitLeave } from "../hooks/use-intern";
import type { TLeaveSubmitPayload } from "../types";
import { getISTDateString } from "../utils/intern-helpers";
import { InternDateInput } from "./intern-date-input";

interface LeaveFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Backend limits: one request spans at most 30 days, ending at most 90 days ahead.
const LEAVE_MAX_DAYS = 30;
const LEAVE_MAX_AHEAD_DAYS = 90;

type LeaveErrors = Partial<Record<"start" | "end" | "reason", string>>;

/** Whole days covered, counting both ends. 0 when the dates are unusable. */
function countDays(start: string, end: string): number {
  if (!start || !end) return 0;
  const days = (Date.parse(end) - Date.parse(start)) / 86_400_000 + 1;
  return days > 0 ? days : 0;
}

function getErrors(start: string, end: string, reason: string): LeaveErrors {
  const errors: LeaveErrors = {};
  if (!start) errors.start = "Pick a start date.";
  else if (start < getISTDateString()) {
    errors.start = "The start date can't be in the past.";
  }
  if (!end) errors.end = "Pick an end date.";
  else if (start && end < start) {
    errors.end = "The end date can't be before the start date.";
  } else if (end > getISTDateString(LEAVE_MAX_AHEAD_DAYS)) {
    errors.end = `Leave can end at most ${LEAVE_MAX_AHEAD_DAYS} days from today.`;
  } else if (countDays(start, end) > LEAVE_MAX_DAYS) {
    errors.end = `One request can cover at most ${LEAVE_MAX_DAYS} days.`;
  }
  if (!reason.trim()) errors.reason = "Say why you need this leave.";
  return errors;
}

export function LeaveFormDialog({ open, onOpenChange }: LeaveFormDialogProps) {
  const [leaveType, setLeaveType] =
    useState<TLeaveSubmitPayload["leave_type"]>("CASUAL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [hasTried, setHasTried] = useState(false);

  const submitMutation = useSubmitLeave();

  useEffect(() => {
    if (!open) return;
    // Intern dates are IST, not the browser's calendar.
    const today = getISTDateString();
    setStartDate(today);
    setEndDate(today);
    setReason("");
    setLeaveType("CASUAL");
    setHasTried(false);
  }, [open]);

  const days = countDays(startDate, endDate);
  const errors = getErrors(startDate, endDate, reason);
  const shown = hasTried ? errors : {};

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    setHasTried(true);
    if (Object.keys(errors).length > 0) return;
    submitMutation.mutate(
      {
        leave_type: leaveType,
        start_date: startDate,
        end_date: endDate,
        reason,
      },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Apply for Leave</DialogTitle>
          <DialogDescription>
            Your Lead reviews every request.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex min-h-0 flex-col gap-4"
        >
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-1">
            <div className="space-y-2">
              <Label htmlFor="leave-form-type">Leave Type</Label>
              <Select
                value={leaveType}
                onValueChange={(value) =>
                  setLeaveType(value as TLeaveSubmitPayload["leave_type"])
                }
              >
                <SelectTrigger id="leave-form-type" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="CASUAL">Casual Leave</SelectItem>
                  <SelectItem value="SICK">Sick Leave</SelectItem>
                  <SelectItem value="EMERGENCY">Emergency Leave</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="leave-form-start"
                label="Start Date"
                error={shown.start}
              >
                <InternDateInput
                  id="leave-form-start"
                  min={getISTDateString()}
                  value={startDate}
                  onChange={setStartDate}
                />
              </Field>
              <Field id="leave-form-end" label="End Date" error={shown.end}>
                <InternDateInput
                  id="leave-form-end"
                  min={startDate || getISTDateString()}
                  max={getISTDateString(LEAVE_MAX_AHEAD_DAYS)}
                  value={endDate}
                  onChange={setEndDate}
                />
              </Field>
            </div>

            {days > 0 && (
              <p
                aria-live="polite"
                className="rounded-xl bg-brand-blue/10 px-4 py-3 text-sm font-semibold text-brand-blue"
              >
                Duration: {days} {days === 1 ? "day" : "days"}
              </p>
            )}

            <Field id="leave-form-reason" label="Reason" error={shown.reason}>
              <Textarea
                id="leave-form-reason"
                rows={4}
                value={reason}
                aria-invalid={Boolean(shown.reason)}
                aria-describedby={
                  shown.reason ? "leave-form-reason-error" : undefined
                }
                onChange={(e) => setReason(e.target.value)}
              />
            </Field>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitMutation.isPending}>
              {submitMutation.isPending ? "Sending…" : "Send request"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
