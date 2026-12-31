"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { StateDisplay } from "@/components/ui/state-display";
import {
  TICKET_GRID_CLASS,
  TicketCard,
  TicketGridSkeleton,
} from "@/components/ui/ticket-card";
import { useCvpTasks } from "../hooks";
import { formatDate } from "../lib/format";
import { CVP_STATUS_LABELS } from "../lib/labels";
import { CVP_TASK_STATUSES } from "../schemas";
import { CvpTaskDialog } from "./cvp-task-dialog";
import { FilterSelect } from "./filter-select";
import { REVIEW_BASE, ReviewHeader } from "./review-nav";
import { CvpStatusBadge } from "./status-badge";

const PER_PAGE = 10;

const SORTS = [
  { value: "end_date", label: "Ends first" },
  { value: "-end_date", label: "Ends last" },
  { value: "start_date", label: "Starts first" },
  { value: "-start_date", label: "Starts last" },
];

const plural = (count: number, one: string, many: string) =>
  `${count.toLocaleString()} ${count === 1 ? one : many}`;

export function CvpTasksView({ isAdmin }: { isAdmin: boolean }) {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);

  const query = useCvpTasks({
    status,
    search,
    sortBy,
    pageIndex: page,
    perPage: PER_PAGE,
  });
  const pagination = query.data?.pagination;

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  return (
    <div className="space-y-6">
      <ReviewHeader
        isAdmin={isAdmin}
        action={
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" /> New task
          </Button>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchBar
          onSearch={handleSearch}
          value={search}
          placeholder="Search by title"
          size="sm"
          showButton={false}
          className="lg:max-w-xs"
        />
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <FilterSelect
            label="Status"
            allLabel="All statuses"
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            options={CVP_TASK_STATUSES.map((value) => ({
              value,
              label: CVP_STATUS_LABELS[value],
            }))}
          />
          <FilterSelect
            label="Sort"
            allLabel="Newest first"
            value={sortBy}
            onChange={(value) => {
              setSortBy(value);
              setPage(1);
            }}
            options={SORTS}
          />
        </div>
      </div>

      {query.isError ? (
        <QueryErrorState
          title="Couldn't load the volunteer tasks"
          error={query.error}
          onRetry={() => query.refetch()}
        />
      ) : !query.data ? (
        <TicketGridSkeleton />
      ) : pagination?.count === 0 ? (
        status || search ? (
          <StateDisplay
            variant="no-results"
            size="sm"
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setStatus("");
                  handleSearch("");
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <StateDisplay
            variant="no-tasks"
            title="No volunteer tasks yet"
            description="Create one and set it active to open it to every campus."
          />
        )
      ) : (
        <div>
          <ul className={TICKET_GRID_CLASS}>
            {query.data.data.map((task) => (
              <li key={task.id}>
                <TicketCard
                  // With a time, JS reads the day as local, so it never shifts.
                  date={`${task.end_date}T00:00`}
                  caption={`${task.end_date.slice(0, 4)} · ends`}
                  emptyLabel="No date"
                  isMuted={task.status !== "ACTIVE"}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="min-w-0 font-display text-lg leading-tight font-bold wrap-anywhere">
                      <Link
                        href={`${REVIEW_BASE}/cvp-tasks/${task.id}`}
                        className="hover:underline"
                      >
                        {task.title}
                      </Link>
                    </h2>
                    <CvpStatusBadge status={task.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(task.start_date)} to {formatDate(task.end_date)}
                  </p>
                  <p className="mt-auto text-sm">
                    {plural(task.submission_count, "submission", "submissions")}{" "}
                    · {plural(task.approved_campus_count, "campus", "campuses")}{" "}
                    approved
                  </p>
                </TicketCard>
              </li>
            ))}
          </ul>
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

      {creating && <CvpTaskDialog onClose={() => setCreating(false)} />}
    </div>
  );
}
