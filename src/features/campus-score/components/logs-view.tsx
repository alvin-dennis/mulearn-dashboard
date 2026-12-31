"use client";

import {
  ArrowRight,
  ClipboardCheck,
  HandHeart,
  type LucideIcon,
  RotateCcw,
  Send,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { cn } from "@/lib/utils";
import { useCampusScoreLogs } from "../hooks";
import { describeLog } from "../lib/describe-log";
import { formatDate, formatDateTime, formatTime } from "../lib/format";
import {
  CVP_STATUS_LABELS,
  LOG_ACTION_LABELS,
  LOG_ENTITY_LABELS,
  STATUS_LABELS,
} from "../lib/labels";
import {
  type CampusScoreLog,
  type CvpTaskStatus,
  LOG_ACTIONS,
  LOG_ENTITIES,
  type SubmissionStatus,
} from "../schemas";
import { DateRange } from "./date-range";
import { FilterSelect } from "./filter-select";
import { REVIEW_BASE, ReviewHeader } from "./review-nav";
import { CvpStatusBadge, StatusBadge } from "./status-badge";

const PER_PAGE = 20;
const NO_FILTERS = {
  entity_name: "",
  action_type: "",
  actor: "",
  date_from: "",
  date_to: "",
};

const LOOKS: Record<string, { icon: LucideIcon; colour: string }> = {
  CAMPUS_SUB_SUBMIT: {
    icon: Send,
    colour: "bg-brand-blue/10 text-brand-blue",
  },
  CAMPUS_SUB_REVIEW: {
    icon: ClipboardCheck,
    colour: "bg-brand-purple/10 text-brand-purple",
  },
  CAMPUS_POINTS_REVERSE: {
    icon: RotateCcw,
    colour: "bg-destructive/10 text-destructive",
  },
  CVP_TASK_MANAGE: {
    icon: HandHeart,
    colour: "bg-success/10 text-success",
  },
};

const labelled = <T extends string>(
  values: readonly T[],
  labels: Record<T, string>,
) => values.map((value) => ({ value, label: labels[value] }));

/** A status from the log as its usual badge, or nothing if it's unknown. */
function LoggedStatus({ value, isTask }: { value: unknown; isTask: boolean }) {
  const status = String(value);
  if (isTask) {
    return status in CVP_STATUS_LABELS ? (
      <CvpStatusBadge status={status as CvpTaskStatus} />
    ) : null;
  }
  return status in STATUS_LABELS ? (
    <StatusBadge status={status as SubmissionStatus} />
  ) : null;
}

function LogEntry({ log }: { log: CampusScoreLog }) {
  const isTask = log.entity_name === "campus_cvp_task";
  const record = isTask ? "task" : "submission";
  const { icon: Icon, colour } =
    LOOKS[log.action_type] ?? LOOKS.CAMPUS_SUB_REVIEW;
  const who = log.actor?.full_name ?? "Unknown user";

  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-start">
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          colour,
        )}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 space-y-1.5 text-sm">
        <p>
          <strong>{who}</strong> ·{" "}
          {LOG_ACTION_LABELS[
            log.action_type as keyof typeof LOG_ACTION_LABELS
          ] ?? log.action_type}
        </p>
        {describeLog(log).map((line) =>
          line.startsWith("Status: ") ? (
            <div key={line}>
              <span className="sr-only">{line}</span>
              <div
                aria-hidden="true"
                className="flex flex-wrap items-center gap-1.5"
              >
                {log.old_data?.status ? (
                  <>
                    <LoggedStatus value={log.old_data.status} isTask={isTask} />
                    <ArrowRight className="size-4 text-muted-foreground" />
                  </>
                ) : null}
                <LoggedStatus value={log.new_data?.status} isTask={isTask} />
              </div>
            </div>
          ) : (
            <p key={line} className="whitespace-pre-wrap wrap-anywhere">
              {line}
            </p>
          ),
        )}
        {/* A task's remarks only repeat "created", "updated" or "deleted". */}
        {!isTask && log.remarks && (
          <p className="whitespace-pre-wrap text-muted-foreground wrap-anywhere">
            Note: {log.remarks}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          {log.actor && `${log.actor.muid} · `}
          {formatTime(log.created_at)}
        </p>
      </div>
      <Button asChild variant="outline" size="sm" className="self-start">
        <Link
          href={`${REVIEW_BASE}/${isTask ? "cvp-tasks/" : ""}${log.entity_id}`}
        >
          Open {record}
          <span className="sr-only">
            : {who}, {formatDateTime(log.created_at)}
          </span>
        </Link>
      </Button>
    </li>
  );
}

function groupByDay(logs: CampusScoreLog[]) {
  const days: { day: string; logs: CampusScoreLog[] }[] = [];
  for (const log of logs) {
    const day = formatDate(log.created_at);
    const last = days.at(-1);
    if (last?.day === day) last.logs.push(log);
    else days.push({ day, logs: [log] });
  }
  return days;
}

export function LogsView() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [page, setPage] = useState(1);

  const setFilter = (key: keyof typeof filters) => (value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };
  const handleActor = useCallback((value: string) => {
    setFilters((current) => ({
      ...current,
      actor: value.trim().toLowerCase(),
    }));
    setPage(1);
  }, []);

  const query = useCampusScoreLogs({
    ...filters,
    pageIndex: page,
    perPage: PER_PAGE,
  });
  const pagination = query.data?.pagination;

  return (
    <div className="space-y-6">
      <ReviewHeader isAdmin />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start">
        <div className="sm:w-72">
          <SearchBar
            onSearch={handleActor}
            value={filters.actor}
            placeholder="Full muid, e.g. asha@mulearn"
            size="sm"
            showButton={false}
          />
          <p className="mt-1 pl-3 text-xs text-muted-foreground">
            Type the whole muid. Part of one finds nothing.
          </p>
        </div>
        <FilterSelect
          label="Record"
          allLabel="All records"
          value={filters.entity_name}
          onChange={setFilter("entity_name")}
          options={labelled(LOG_ENTITIES, LOG_ENTITY_LABELS)}
        />
        <FilterSelect
          label="Action"
          allLabel="All actions"
          value={filters.action_type}
          onChange={setFilter("action_type")}
          options={labelled(LOG_ACTIONS, LOG_ACTION_LABELS)}
        />
        <DateRange
          from={filters.date_from}
          to={filters.date_to}
          onFrom={setFilter("date_from")}
          onTo={setFilter("date_to")}
        />
      </div>

      {query.isError ? (
        <QueryErrorState
          title="Couldn't load the activity log"
          error={query.error}
          onRetry={() => query.refetch()}
        />
      ) : !query.data ? (
        <div className="space-y-3" aria-busy="true">
          <Skeleton className="h-5 w-28 rounded-full" />
          {["a", "b", "c", "d"].map((key) => (
            <Skeleton key={key} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      ) : pagination?.count === 0 ? (
        Object.values(filters).some(Boolean) ? (
          <StateDisplay
            variant="no-results"
            size="sm"
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setFilters(NO_FILTERS);
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <StateDisplay
            variant="no-results"
            title="Nothing logged yet"
            description="Submissions, reviews and volunteer task changes show up here."
          />
        )
      ) : (
        <div className="space-y-6">
          {groupByDay(query.data.data).map(({ day, logs }) => (
            <section key={day} className="space-y-3">
              <h2 className="text-sm font-semibold text-muted-foreground">
                {day}
              </h2>
              <ul className="space-y-3">
                {logs.map((log) => (
                  <LogEntry key={log.id} log={log} />
                ))}
              </ul>
            </section>
          ))}
          {pagination && (
            <Pagination
              currentPage={page}
              totalPages={pagination.totalPages}
              perPage={PER_PAGE}
              totalCount={pagination.count}
              disabled={query.isPlaceholderData}
              onPageChange={setPage}
            />
          )}
        </div>
      )}
    </div>
  );
}
