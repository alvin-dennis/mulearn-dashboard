"use client";

import { type ReactNode, useState } from "react";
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
import { useReviewSubmission } from "../hooks";
import type { ReviewAction, ReviewSubmission } from "../schemas";

const NOTE_MAX = 500;

const COPY: Record<ReviewAction, { title: string; confirm: string }> = {
  approve: { title: "Approve this submission?", confirm: "Approve" },
  "request-changes": { title: "Ask for changes", confirm: "Request changes" },
  reject: { title: "Reject this submission?", confirm: "Reject" },
  revoke: { title: "Revoke this approval?", confirm: "Revoke approval" },
};

interface ReviewDialogProps {
  submission: ReviewSubmission;
  points: number;
  action: ReviewAction;
  onClose: () => void;
}

/** Mounted only while open, so each decision starts with an empty note. */
export function ReviewDialog({
  submission,
  points,
  action,
  onClose,
}: ReviewDialogProps) {
  const [note, setNote] = useState("");
  const review = useReviewSubmission(submission.id);
  const copy = COPY[action];
  const noteRequired = action !== "approve";
  const isDestructive = action === "reject" || action === "revoke";

  const campus = submission.campus.title;
  const amount = <strong className="text-foreground">{points} points</strong>;
  const descriptions: Record<ReviewAction, ReactNode> = {
    approve: (
      <>
        {campus} gets {amount} for “{submission.title}” right away.
      </>
    ),
    "request-changes": (
      <>
        The Campus Lead of {campus} can edit “{submission.title}” and send it
        again.
      </>
    ),
    reject: (
      <>
        {campus} gets no points for “{submission.title}”.
      </>
    ),
    revoke: (
      <>
        {campus} loses {amount} for “{submission.title}”. This is final and
        can't be undone.
      </>
    ),
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && !review.isPending && onClose()}
    >
      <DialogContent className="sm:max-w-md">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            review.mutate(
              { action, note: note.trim() },
              { onSuccess: onClose },
            );
          }}
        >
          <DialogHeader>
            <DialogTitle>{copy.title}</DialogTitle>
            <DialogDescription className="wrap-anywhere">
              {descriptions[action]}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="review-note">
              Note{noteRequired ? "" : " (optional)"}
            </Label>
            <Textarea
              id="review-note"
              rows={4}
              maxLength={NOTE_MAX}
              required={noteRequired}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              aria-describedby="review-note-help"
            />
            <p
              id="review-note-help"
              className="flex justify-between text-xs text-muted-foreground"
            >
              <span>The Campus Lead will see this note.</span>
              <span>
                {note.length}/{NOTE_MAX}
              </span>
            </p>
          </div>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={review.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={isDestructive ? "destructive" : "default"}
              disabled={review.isPending || (noteRequired && !note.trim())}
            >
              {review.isPending ? "Saving…" : copy.confirm}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
