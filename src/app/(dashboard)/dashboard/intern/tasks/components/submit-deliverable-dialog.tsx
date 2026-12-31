"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { type TInternTask, useUpdateTaskStatus } from "@/features/intern";

const LINK_MAX = 500;
const LATE_REASON_MAX = 1000;

export type TSubmission = {
  task: TInternTask;
  /** Null when editing a task that is already submitted. */
  status: TInternTask["status"] | null;
};

function getLinkError(link: string): string | null {
  if (!link) return "Please enter a submission URL";
  try {
    const { protocol } = new URL(link);
    return protocol === "http:" || protocol === "https:"
      ? null
      : "Submission link must start with http:// or https://";
  } catch {
    return "Please enter a valid URL (e.g. https://github.com/...)";
  }
}

function FieldError({ id, message }: { id: string; message?: string | null }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm text-destructive">
      {message}
    </p>
  );
}

function SubmitForm({
  task,
  status,
  onClose,
}: TSubmission & { onClose: () => void }) {
  const mutation = useUpdateTaskStatus();
  const [link, setLink] = useState(task.output_link ?? "");
  const [lateReason, setLateReason] = useState(task.late_reason ?? "");
  const [errors, setErrors] = useState<{
    link?: string | null;
    reason?: string | null;
  }>({});

  const isEditing = status === null;
  // `days_late` counts the first submission, so it stays after a send back.
  const asksReason = task.late_reason_required || task.days_late > 0;
  const isReasonRequired =
    task.late_reason_required || (asksReason && !!task.late_reason);

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    const output_link = link.trim();
    const late_reason = lateReason.trim();
    const linkError = getLinkError(output_link);
    const reasonError =
      isReasonRequired && !late_reason
        ? "Please give a reason for the delay"
        : null;
    setErrors({ link: linkError, reason: reasonError });
    if (linkError || reasonError) return;

    mutation.mutate(
      {
        id: task.id,
        status: status ?? undefined,
        outputLink: output_link,
        lateReason: asksReason && late_reason ? late_reason : undefined,
      },
      { onSuccess: onClose },
    );
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {asksReason && (
        <div className="space-y-1 rounded-xl bg-warning/10 p-4 text-sm text-foreground">
          <p className="font-semibold">The deadline has passed</p>
          <p>Late tasks earn less karma unless your reason is accepted.</p>
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="output-link-input">Submission link</Label>
        <Input
          id="output-link-input"
          type="url"
          required
          maxLength={LINK_MAX}
          placeholder="https://github.com/... or similar"
          value={link}
          onChange={(e) => {
            setLink(e.target.value);
            setErrors((prev) => ({ ...prev, link: null }));
          }}
          aria-invalid={!!errors.link}
          aria-describedby={errors.link ? "output-link-error" : undefined}
        />
        <FieldError id="output-link-error" message={errors.link} />
      </div>
      {asksReason && (
        <div className="space-y-2">
          <Label htmlFor="late-reason-input">
            Reason for the delay{!isReasonRequired && " (optional)"}
          </Label>
          <Textarea
            id="late-reason-input"
            required={isReasonRequired}
            maxLength={LATE_REASON_MAX}
            rows={3}
            value={lateReason}
            onChange={(e) => {
              setLateReason(e.target.value);
              setErrors((prev) => ({ ...prev, reason: null }));
            }}
            aria-invalid={!!errors.reason}
            aria-describedby={errors.reason ? "late-reason-error" : undefined}
          />
          <FieldError id="late-reason-error" message={errors.reason} />
        </div>
      )}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending
            ? "Submitting…"
            : isEditing
              ? "Save changes"
              : "Submit task"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function SubmitDeliverableDialog({
  submission,
  onClose,
}: {
  submission: TSubmission | null;
  onClose: () => void;
}) {
  const isEditing = submission?.status === null;
  return (
    <Dialog open={!!submission} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="pr-6 wrap-anywhere">
            {isEditing ? "Edit submission" : "Submit task"}
            {submission && `: ${submission.task.title}`}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "You can change this until your Lead verifies the task."
              : "Once submitted, only your Lead can send the task back to you."}
          </DialogDescription>
        </DialogHeader>
        {submission && (
          <SubmitForm
            key={submission.task.id}
            {...submission}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
