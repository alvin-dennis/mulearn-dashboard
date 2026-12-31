"use client";

import { AlertTriangle, Info } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { useReview } from "../hooks";
import { TYPE_INFO } from "../lib/labels";
import type { ReviewAction } from "../schemas";
import { BackLink } from "./back-link";
import { Note, RecordHeader, RecordSkeleton } from "./page-parts";
import { ReviewDialog } from "./review-dialog";
import { REVIEW_BASE } from "./review-nav";
import { StatusBadge } from "./status-badge";
import { SubmissionDetails } from "./submission-details";
import { Timeline } from "./timeline";

const DUPLICATE_REASONS: Record<string, string> = {
  SAME_TITLE: "same title",
  OVERLAPPING_DATES_SAME_IG: "same dates and interest group",
};

/** Outlined, but readable on the solid blue card. */
const ON_BLUE =
  "border-on-brand/60 text-on-brand hover:bg-on-brand hover:text-brand-blue";

export function ReviewDetailView({ id }: { id: string }) {
  const { data: submission, isLoading, error, refetch } = useReview(id);
  const [action, setAction] = useState<ReviewAction | null>(null);
  const back = <BackLink href={REVIEW_BASE}>Back to submissions</BackLink>;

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

  const { allowed_actions: allowed, duplicate_warnings: duplicates } =
    submission;
  const type = TYPE_INFO[submission.submission_type];
  const points = submission.points ?? type.points;
  const canDecide = Object.values(allowed).some(Boolean);

  return (
    <div className="space-y-6">
      {back}
      <RecordHeader
        type={submission.submission_type}
        title={submission.title}
        meta={
          <>
            <span className="font-medium text-foreground">
              {submission.campus.title}
            </span>
            · {type.label} · {points} points
            <StatusBadge status={submission.status} />
          </>
        }
      />

      {!submission.can_review && (
        <Alert className="rounded-2xl">
          <Info />
          <AlertTitle>This is your own campus</AlertTitle>
          <AlertDescription>Another reviewer has to decide.</AlertDescription>
        </Alert>
      )}

      {duplicates.length > 0 && (
        <Note icon={AlertTriangle} title="This may be the same work as">
          <ul className="space-y-1">
            {duplicates.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center gap-2">
                <Link
                  href={`${REVIEW_BASE}/${d.id}`}
                  className="font-medium text-brand-blue hover:underline"
                >
                  {d.title}
                </Link>
                ({DUPLICATE_REASONS[d.reason] ?? d.reason})
                <StatusBadge status={d.status} />
              </li>
            ))}
          </ul>
        </Note>
      )}

      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[2fr_1fr] lg:items-start">
        <SubmissionDetails submission={submission} isReview />
        {/* On phones the card joins the outer column, so it can stick. */}
        <div className="space-y-4 max-lg:contents">
          {canDecide && (
            <section
              aria-label="Your decision"
              className="z-10 rounded-3xl bg-brand-blue p-4 text-on-brand max-lg:sticky max-lg:bottom-2 lg:p-5"
            >
              <p className="flex items-baseline justify-between gap-2 lg:block">
                <span className="text-sm">Worth</span>{" "}
                <strong className="font-display text-lg lg:block lg:text-3xl">
                  {points} points
                </strong>
              </p>
              <div className="mt-3 flex flex-wrap gap-2 *:flex-1 lg:flex-col">
                {allowed.approve && (
                  <Button
                    variant="inverted"
                    onClick={() => setAction("approve")}
                  >
                    Approve
                  </Button>
                )}
                {allowed.request_changes && (
                  <Button
                    variant="outline"
                    className={ON_BLUE}
                    onClick={() => setAction("request-changes")}
                  >
                    Request changes
                  </Button>
                )}
                {allowed.reject && (
                  <Button
                    variant="outline"
                    className={ON_BLUE}
                    onClick={() => setAction("reject")}
                  >
                    Reject
                  </Button>
                )}
                {allowed.revoke && (
                  <Button
                    variant="outline"
                    className={ON_BLUE}
                    onClick={() => setAction("revoke")}
                  >
                    Revoke approval
                  </Button>
                )}
              </div>
            </section>
          )}
          <Timeline entries={submission.timeline} />
        </div>
      </div>

      {action && (
        <ReviewDialog
          submission={submission}
          points={points}
          action={action}
          onClose={() => setAction(null)}
        />
      )}
    </div>
  );
}
