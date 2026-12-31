"use client";

import { MessageSquareWarning } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { StateDisplay } from "@/components/ui/state-display";
import { useSubmission } from "../hooks";
import { TYPE_INFO } from "../lib/labels";
import { SUBMISSION_TYPES, type SubmissionType } from "../schemas";
import { BackLink } from "./back-link";
import { Note, RecordHeader, RecordSkeleton } from "./page-parts";
import { StatusBadge } from "./status-badge";
import { SubmissionForm } from "./submission-form";
import { LEAD_BASE } from "./submissions-view";
import { TypeTile } from "./type-tile";

/** Step 1 picks the type (it can't change later), step 2 is the form. */
export function NewSubmissionView({ type }: { type?: SubmissionType }) {
  if (type) {
    return (
      <div className="space-y-6">
        <BackLink href={`${LEAD_BASE}/new`}>Choose another type</BackLink>
        <RecordHeader
          type={type}
          title={`New ${TYPE_INFO[type].label.toLowerCase()} submission`}
          meta={TYPE_INFO[type].description}
        />
        <SubmissionForm key={type} type={type} />
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <BackLink href={LEAD_BASE}>Back to Campus Score</BackLink>
      <PageHeader
        title="New submission"
        description="What did your campus do? You can't change the type later."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {SUBMISSION_TYPES.map((value) => (
          <Link
            key={value}
            href={`${LEAD_BASE}/new?type=${value}`}
            className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 outline-none transition-colors hover:border-brand-blue focus-visible:ring-2 focus-visible:ring-ring"
          >
            <TypeTile type={value} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold">
                  {TYPE_INFO[value].label}
                </h2>
                <Badge className="bg-brand-blue/10 text-brand-blue shadow-none hover:bg-brand-blue/10">
                  {TYPE_INFO[value].points} points
                </Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {TYPE_INFO[value].description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function EditSubmissionView({ id }: { id: string }) {
  const { data: submission, isLoading, error, refetch } = useSubmission(id);
  const back = (
    <BackLink href={`${LEAD_BASE}/${id}`}>Back to submission</BackLink>
  );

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
  if (!submission.allowed_actions.edit) {
    return (
      <StateDisplay
        variant="no-tasks"
        title="This submission can't be edited now"
        description="It is waiting for review or already decided."
        action={
          <Button asChild variant="outline">
            <Link href={`${LEAD_BASE}/${id}`}>Open submission</Link>
          </Button>
        }
      />
    );
  }

  const note = submission.latest_review.note;
  return (
    <div className="space-y-6">
      {back}
      <RecordHeader
        type={submission.submission_type}
        title={submission.title}
        meta={
          <>
            {TYPE_INFO[submission.submission_type].label}
            <StatusBadge status={submission.status} />
          </>
        }
      />
      {note && (
        <Note icon={MessageSquareWarning} title="What the reviewer asked for">
          {note}
        </Note>
      )}
      <SubmissionForm
        type={submission.submission_type}
        submission={submission}
      />
    </div>
  );
}
