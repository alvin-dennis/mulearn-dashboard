"use client";

import { AlertCircle, MessageSquareWarning } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useDeleteSubmission,
  useSubmission,
  useSubmissionTimeline,
  useSubmitSubmission,
} from "../hooks";
import { type FieldError, getFieldErrors } from "../lib/field-errors";
import { fieldLabel, NOTE_STATUSES, TYPE_INFO } from "../lib/labels";
import { BackLink } from "./back-link";
import { Note, RecordHeader, RecordSkeleton } from "./page-parts";
import { StatusBadge } from "./status-badge";
import { StatusSteps } from "./status-steps";
import { SubmissionDetails } from "./submission-details";
import { LEAD_BASE } from "./submissions-view";
import { Timeline } from "./timeline";

export function SubmissionDetailView({ id }: { id: string }) {
  const router = useRouter();
  const { data: submission, isLoading, error, refetch } = useSubmission(id);
  const timeline = useSubmissionTimeline(id);
  const submit = useSubmitSubmission(id);
  const remove = useDeleteSubmission();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [problems, setProblems] = useState<FieldError[]>([]);

  const back = <BackLink href={LEAD_BASE}>Back to Campus Score</BackLink>;

  if (!submission) {
    return (
      <div className="space-y-4">
        {back}
        {isLoading ? (
          <RecordSkeleton />
        ) : (
          <QueryErrorState
            title="Couldn't load this submission"
            error={error}
            onRetry={() => refetch()}
          />
        )}
      </div>
    );
  }

  const {
    allowed_actions: allowed,
    latest_review: review,
    status,
  } = submission;
  const type = TYPE_INFO[submission.submission_type];

  return (
    <div className="space-y-6">
      {back}
      <RecordHeader
        type={submission.submission_type}
        title={submission.title}
        meta={
          <>
            {type.label} ·{" "}
            {submission.points !== null
              ? `${submission.points} points`
              : `worth ${type.points} points`}
            <StatusBadge status={status} />
          </>
        }
        action={
          <>
            {allowed.delete && (
              <Button
                variant="plain-destructive"
                onClick={() => setConfirmDelete(true)}
              >
                Delete
              </Button>
            )}
            {allowed.edit && (
              <Button variant="outline" asChild>
                <Link href={`${LEAD_BASE}/${id}/edit`}>Edit</Link>
              </Button>
            )}
            {allowed.submit && (
              <Button
                disabled={submit.isPending}
                onClick={() => {
                  setProblems([]);
                  submit.mutate(undefined, {
                    onError: (e) => setProblems(getFieldErrors(e)),
                  });
                }}
              >
                {submit.isPending ? "Submitting…" : "Submit for review"}
              </Button>
            )}
          </>
        }
      />

      {problems.length > 0 && (
        <Alert variant="destructive" className="rounded-2xl">
          <AlertCircle />
          <AlertTitle>Fix these before you submit</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">
              {problems.map((p) => (
                <li key={p.path}>
                  {fieldLabel(p.path)}: {p.message}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <StatusSteps status={status} />

      {review.note && NOTE_STATUSES.includes(status) && (
        <Note
          icon={MessageSquareWarning}
          title={`Note from ${review.reviewed_by?.full_name ?? "the reviewer"}`}
        >
          {review.note}
        </Note>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <SubmissionDetails submission={submission} />
        {timeline.data ? (
          <Timeline entries={timeline.data} />
        ) : timeline.isError ? (
          <QueryErrorState
            title="Couldn't load the history"
            error={timeline.error}
            onRetry={() => timeline.refetch()}
          />
        ) : (
          <Skeleton className="h-40 w-full rounded-xl" />
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        variant="destructive"
        title={`Delete “${submission.title}”?`}
        description="This can't be undone. Anything it was linked to becomes available again."
        isPending={remove.isPending}
        onConfirm={() =>
          remove.mutate(id, {
            onSuccess: () => router.replace(LEAD_BASE),
            onError: () => setConfirmDelete(false),
          })
        }
      />
    </div>
  );
}
