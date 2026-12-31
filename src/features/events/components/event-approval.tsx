"use client";

import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { Textarea } from "@/components/ui/textarea";
import { formatShortDate } from "@/lib/datetime";
import { useEventApproval, usePublishEvent } from "../hooks";
import { approvalContextFor, resolveApprovalTier } from "../lib/events.policy";
import type { EventDetail } from "../types";
import { EventSteps } from "./event-steps";

/** The review before the admin one, if this event has it. */
function getFirstReview(event: EventDetail): string | null {
  const organiser = event.organizer.type ?? event.organizer.organiser_type;
  if (event.status === "pending_mentor_approval" && organiser !== "company") {
    return "Mentor approval";
  }
  if (organiser === "company") return "Company approval";
  if (
    event.status === "pending_campus_approval" ||
    organiser === "campus" ||
    organiser === "campus_ig"
  ) {
    return "Campus approval";
  }
  return null;
}

interface ApprovalStepsProps {
  event: EventDetail;
  canApprove: boolean;
}

export function ApprovalSteps({ event, canApprove }: ApprovalStepsProps) {
  if (event.status === "cancelled") {
    return (
      <Alert variant="destructive">
        <AlertTitle>This event is cancelled</AlertTitle>
        <AlertDescription>It can no longer be edited.</AlertDescription>
      </Alert>
    );
  }

  const firstReview = getFirstReview(event);
  const waiting = canApprove ? "Waiting for you" : "Waiting for approval";
  const live =
    event.status === "completed"
      ? { label: "Completed", hint: "The event is over" }
      : event.status === "ongoing"
        ? { label: "Live", hint: "Happening now" }
        : { label: "Live", hint: "Visible to users" };
  const labels = [
    "Draft",
    ...(firstReview ? [firstReview] : []),
    "Admin publish",
    live.label,
  ];
  const current =
    event.status === "draft"
      ? 0
      : event.status === "pending_approval"
        ? labels.indexOf("Admin publish")
        : event.status.startsWith("pending")
          ? 1
          : labels.length;

  return (
    <EventSteps
      label="Publishing steps"
      isStacked
      current={current}
      steps={labels.map((label, index) => ({
        label,
        hint:
          index === 0
            ? current === 0
              ? "Not visible to others yet"
              : formatShortDate(event.created_at)
            : index === current
              ? waiting
              : index === labels.length - 1 && current === labels.length
                ? live.hint
                : undefined,
      }))}
    />
  );
}

interface ApprovalActionsProps extends ApprovalStepsProps {
  /** Admins publish directly. Everyone else sends the event for review. */
  canSelfPublish: boolean;
}

/** Publish a draft, or approve or reject an event that is waiting. */
export function ApprovalActions({
  event,
  canApprove,
  canSelfPublish,
}: ApprovalActionsProps) {
  const [decision, setDecision] = useState<"approve" | "reject" | null>(null);
  const [text, setText] = useState("");
  const publish = usePublishEvent(event.id);
  const { approve, reject } = useEventApproval(event.id);
  const tier = resolveApprovalTier(
    event.status,
    approvalContextFor(event.organizer, []).organiserType,
  );
  const isRejecting = decision === "reject";

  const close = () => {
    setDecision(null);
    setText("");
  };

  const confirm = () => {
    if (!tier) return;
    if (isRejecting) {
      reject.mutate({ tier, reason: text.trim() }, { onSuccess: close });
    } else {
      approve.mutate({ tier, note: text || undefined }, { onSuccess: close });
    }
  };

  if (event.status === "draft") {
    return (
      <Button onClick={() => publish.mutate()} disabled={publish.isPending}>
        {canSelfPublish ? "Publish now" : "Submit for review"}
      </Button>
    );
  }
  if (!tier || !canApprove) return null;

  return (
    <>
      <Button variant="outline" onClick={() => setDecision("reject")}>
        Reject
      </Button>
      <Button onClick={() => setDecision("approve")}>Approve</Button>

      <Dialog
        open={decision !== null}
        onOpenChange={(open) => !open && close()}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {isRejecting ? "Reject this event?" : "Approve this event?"}
            </DialogTitle>
            <DialogDescription>{event.title}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="approval-text">
              {isRejecting ? "Reason for rejection" : "Note (optional)"}
            </Label>
            <Textarea
              id="approval-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-h-28"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button
              variant={isRejecting ? "destructive" : "default"}
              onClick={confirm}
              disabled={
                approve.isPending ||
                reject.isPending ||
                (isRejecting && !text.trim())
              }
            >
              {isRejecting ? "Confirm Reject" : "Confirm Approve"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
