"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { useCvpTask, useDeleteCvpTask } from "../hooks";
import { formatDate, formatDateTime } from "../lib/format";
import { BackLink } from "./back-link";
import { CvpTaskDialog } from "./cvp-task-dialog";
import { RecordHeader, RecordSkeleton } from "./page-parts";
import { REVIEW_BASE } from "./review-nav";
import { CvpStatusBadge, StatusBadge } from "./status-badge";

const LIST = `${REVIEW_BASE}/cvp-tasks`;

export function CvpTaskDetailView({ id }: { id: string }) {
  const router = useRouter();
  const { data: task, isLoading, error, refetch } = useCvpTask(id);
  const remove = useDeleteCvpTask();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const back = <BackLink href={LIST}>Back to volunteer tasks</BackLink>;

  if (!task) {
    return (
      <div className="space-y-4">
        {back}
        {isLoading ? (
          <RecordSkeleton />
        ) : (
          <QueryErrorState
            title="Couldn't load this task"
            error={error}
            onRetry={() => refetch()}
          />
        )}
      </div>
    );
  }

  const counts = [
    { label: "Submissions", value: task.submission_count },
    { label: "Campuses approved", value: task.approved_campus_count },
  ];

  return (
    <div className="space-y-6">
      {back}
      <RecordHeader
        type="CVP"
        title={task.title}
        meta={
          <>
            {formatDate(task.start_date)} to {formatDate(task.end_date)}
            <CvpStatusBadge status={task.status} />
          </>
        }
        action={
          <>
            {/* The API refuses once a campus has submitted, even if revoked. */}
            {task.campuses.length === 0 && (
              <Button
                variant="plain-destructive"
                onClick={() => setConfirmDelete(true)}
              >
                Delete
              </Button>
            )}
            <Button onClick={() => setEditing(true)}>Edit</Button>
          </>
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card className="gap-4 rounded-2xl shadow-none">
          <CardHeader>
            <CardTitle>What to do</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 whitespace-pre-wrap text-sm wrap-anywhere">
            <p>{task.description}</p>
            <div className="rounded-2xl bg-brand-blue/10 p-4">
              <h3 className="font-semibold">What campuses must hand in</h3>
              <p className="mt-1">{task.deliverables}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="gap-4 rounded-2xl shadow-none">
          <CardHeader>
            <CardTitle>Campuses</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="grid grid-cols-2 gap-3">
              {counts.map(({ label, value }) => (
                <div key={label} className="rounded-2xl bg-muted/60 p-4">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="font-display text-2xl font-bold">
                    {value.toLocaleString()}
                  </dd>
                </div>
              ))}
            </dl>
            {task.campuses.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No campus has submitted for this task yet.
              </p>
            ) : (
              <>
                <ul className="divide-y divide-border">
                  {task.campuses.map((row) => (
                    <li
                      key={row.submission_id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`${REVIEW_BASE}/${row.submission_id}`}
                          className="text-sm font-medium hover:underline"
                        >
                          {row.campus.title}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          Updated {formatDateTime(row.updated_at)}
                        </p>
                      </div>
                      <StatusBadge status={row.status} />
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-muted-foreground">
                  A task can't be deleted once a campus has submitted for it.
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {editing && (
        <CvpTaskDialog task={task} onClose={() => setEditing(false)} />
      )}
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        variant="destructive"
        title={`Delete “${task.title}”?`}
        description="This can't be undone. A campus with a draft for it won't be able to submit."
        isPending={remove.isPending}
        onConfirm={() =>
          remove.mutate(id, {
            onSuccess: () => router.replace(LIST),
            onError: () => setConfirmDelete(false),
          })
        }
      />
    </div>
  );
}
