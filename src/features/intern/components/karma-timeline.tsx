"use client";

import {
  CalendarDays,
  CircleCheck,
  Clock,
  type LucideIcon,
  Star,
} from "lucide-react";
import { useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import Table from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { KarmaBadge } from "@/features/shared";
import { formatShortDate } from "@/lib/datetime";
import { useInternActivityLog } from "../hooks/use-intern";
import type { TInternActivity, TInternActivityLog } from "../types";

const SOURCES: Record<
  TInternActivityLog["source"],
  { label: string; icon: LucideIcon }
> = {
  DAILY_LOG: { label: "Daily log", icon: Clock },
  TASK_APPRAISED: { label: "Task appraised", icon: Star },
  TASK_VERIFIED: { label: "Task verified", icon: CircleCheck },
  MONTHLY_REVIEW: { label: "Monthly review", icon: CalendarDays },
};

const PENDING_COLUMNS = [
  { column: "task_title", Label: "Task", isSortable: false },
  { column: "hashtag", Label: "Hashtag", isSortable: false },
  { column: "submitted_at", Label: "Submitted", isSortable: false },
  { column: "karma", Label: "Karma", isSortable: false },
];

const CARD = "rounded-2xl border border-border bg-card p-4 sm:p-5";

function WaitingForAppraisal({
  tasks,
}: {
  tasks: TInternActivity["pending_appraisal"];
}) {
  const total = tasks.reduce((sum, task) => sum + task.pending_karma, 0);
  return (
    <section aria-label="Waiting for appraisal" className={`${CARD} space-y-4`}>
      <div>
        <h2 className="font-display text-lg font-bold text-foreground">
          Waiting for appraisal
        </h2>
        <p className="text-sm text-muted-foreground">
          About {total.toLocaleString()} karma on its way
        </p>
      </div>
      <Table
        rows={tasks.map((task) => ({ id: task.task_id }))}
        page={1}
        perPage={tasks.length}
        columnOrder={PENDING_COLUMNS}
        slNoCellClassName="hidden"
        customCellRender={(column, row) => {
          const task = tasks.find(({ task_id }) => task_id === row.id);
          if (!task) return null;
          switch (column) {
            case "task_title":
              return (
                <span className="font-medium text-foreground wrap-anywhere">
                  {task.task_title}
                </span>
              );
            case "hashtag":
              return (
                <span className="wrap-anywhere">{task.hashtag || "—"}</span>
              );
            case "submitted_at":
              return (
                <span>
                  {task.submitted_at ? formatShortDate(task.submitted_at) : "—"}
                </span>
              );
            default:
              return <KarmaBadge karma={task.pending_karma} />;
          }
        }}
      >
        <THead
          columnOrder={PENDING_COLUMNS}
          onIconClick={() => {}}
          action={false}
          slNoClassName="hidden"
        />
        {null}
        <Blank />
      </Table>
    </section>
  );
}

/** Karma still on its way, then every credit, newest first. */
export function KarmaTimeline() {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const { data, isLoading, error, refetch } = useInternActivityLog({
    page,
    perPage,
    sortBy: "-created_at",
  });
  const credited = data?.data ?? [];
  const pending = data?.pending_appraisal ?? [];

  const renderCredits = () => {
    if (isLoading) {
      return (
        <div className={`${CARD} space-y-5`}>
          {["a", "b", "c", "d", "e"].map((row) => (
            <div key={row} className="flex items-center gap-3">
              <Skeleton className="size-8 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-40 max-w-full" />
                <Skeleton className="h-4 w-56 max-w-full" />
              </div>
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
          ))}
        </div>
      );
    }
    if (!data) {
      return (
        <QueryErrorState
          title="We couldn't load your karma history"
          error={error}
          // A later page has no pagination to go back with, so return to page 1.
          onRetry={() => (page === 1 ? refetch() : setPage(1))}
        />
      );
    }
    if (credited.length === 0) {
      return (
        <StateDisplay
          variant="no-results"
          size="sm"
          title="No karma yet"
          description="It shows up here once a task or timesheet is approved."
        />
      );
    }
    return (
      <div>
        <ol className={CARD}>
          {credited.map((row) => {
            const { label, icon: Icon } = SOURCES[row.source] ?? {
              label: row.source,
              icon: Star,
            };
            return (
              <li key={row.id} className="group flex gap-3">
                <div className="flex flex-col items-center">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-0.5 flex-1 bg-brand-blue/20 group-last:hidden"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-4 gap-y-1 pb-5 group-last:pb-0">
                  <div className="min-w-0 space-y-1">
                    <p className="font-semibold text-foreground wrap-anywhere">
                      {row.task_title}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                      <Badge
                        variant={
                          row.source === "DAILY_LOG" ? "secondary" : "success"
                        }
                      >
                        {label}
                      </Badge>
                      <span className="wrap-anywhere">{row.hashtag}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <KarmaBadge karma={row.karma} />
                    {formatShortDate(row.created_at)}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <Pagination
          currentPage={page}
          totalPages={data.pagination.totalPages || 1}
          perPage={perPage}
          totalCount={data.pagination.count}
          onPageChange={setPage}
          onPerPageChange={(size) => {
            setPerPage(size);
            setPage(1);
          }}
        />
      </div>
    );
  };

  return (
    <>
      {pending.length > 0 && <WaitingForAppraisal tasks={pending} />}
      <section aria-label="Karma History">{renderCredits()}</section>
    </>
  );
}
