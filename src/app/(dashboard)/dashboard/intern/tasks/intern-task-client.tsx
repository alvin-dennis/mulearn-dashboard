"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import Table from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { StateDisplay } from "@/components/ui/state-display";
import {
  formatTaskStatus,
  isSubmittedStatus,
  TaskKarmaChip,
  type TInternTask,
  useInternTasks,
  useUpdateTaskStatus,
} from "@/features/intern";
import {
  SubmitDeliverableDialog,
  type TSubmission,
} from "./components/submit-deliverable-dialog";
import { TaskBoard, TaskBoardSkeleton } from "./components/task-board";
import { TaskDetailDialog } from "./components/task-detail-dialog";
import { TaskProgressBadge } from "./components/task-progress-badge";
import { EDITABLE_STATUSES } from "./components/task-status-control";
import { formatDeadline, formatLevel } from "./lib/task-format";

const COLUMNS = [
  { column: "title", Label: "Task", isSortable: false },
  { column: "category", Label: "Category", isSortable: false },
  { column: "complexity", Label: "Complexity", isSortable: false },
  { column: "deadline", Label: "Due", isSortable: false },
  { column: "karma", Label: "Karma", isSortable: false },
  { column: "status", Label: "Status", isSortable: false },
];

const FILTER_CLASS = "w-auto rounded-full sm:w-auto";

export function InternTasksPageClient() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [view, setView] = useState<"board" | "table">("board");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(20);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [submission, setSubmission] = useState<TSubmission | null>(null);

  const { data, isLoading, error, refetch } = useInternTasks({
    page,
    perPage,
    search: search || undefined,
  });
  const updateStatusMutation = useUpdateTaskStatus();

  const tasks = data?.data ?? [];
  const totalPages = data?.pagination.totalPages ?? 1;
  const filteredTasks = tasks.filter(
    (task) => !statusFilter || task.status === statusFilter,
  );

  // Read from the list, so the open sheet follows every change.
  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);
  const handleStatusChange = (
    task: TInternTask,
    status: TInternTask["status"],
  ) => {
    if (isSubmittedStatus(status)) setSubmission({ task, status });
    else updateStatusMutation.mutate({ id: task.id, status });
  };

  const pagination = data && (
    <Pagination
      currentPage={page}
      totalPages={totalPages}
      perPage={perPage}
      totalCount={data.pagination.count}
      onPageChange={setPage}
      onPerPageChange={(value) => {
        setPerPage(value);
        setPage(1);
      }}
    />
  );

  const renderTasks = () => {
    if (error && !data) {
      return (
        <QueryErrorState
          title="We couldn't load your tasks"
          error={error}
          onRetry={() => refetch()}
        />
      );
    }
    if (!isLoading && filteredTasks.length === 0) {
      if (!search && !statusFilter) {
        return (
          <StateDisplay
            variant="no-tasks"
            title="No tasks assigned to you"
            description="Your Lead assigns work here."
            action={
              <Button asChild variant="outline">
                <Link href="/dashboard/intern/team">View my team</Link>
              </Button>
            }
          />
        );
      }
      return (
        <>
          <StateDisplay
            variant="no-results"
            title="No matching tasks"
            description={
              statusFilter && totalPages > 1
                ? "The status filter checks one page at a time. Try the next page."
                : "Try a different search or status."
            }
          />
          {totalPages > 1 && pagination}
        </>
      );
    }
    if (view === "board") {
      return isLoading ? (
        <TaskBoardSkeleton />
      ) : (
        <>
          <TaskBoard
            tasks={filteredTasks}
            showCounts={totalPages <= 1}
            onOpen={(task) => setSelectedTaskId(task.id)}
          />
          {pagination}
        </>
      );
    }
    return (
      <Table
        rows={filteredTasks.map(({ id, title }) => ({ id, title }))}
        isLoading={isLoading}
        page={page}
        perPage={perPage}
        columnOrder={COLUMNS}
        slNoCellClassName="hidden"
        customCellRender={(column, row) => {
          const task = filteredTasks.find(({ id }) => id === row.id);
          if (!task) return null;
          switch (column) {
            case "title":
              return (
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedTaskId(task.id)}
                    className="cursor-pointer rounded-sm text-left font-semibold text-brand-blue underline-offset-4 outline-none wrap-anywhere hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {task.title}
                  </button>
                  {task.hashtag && (
                    <p className="text-xs text-muted-foreground wrap-anywhere">
                      {task.hashtag}
                    </p>
                  )}
                </div>
              );
            case "category":
              return <span>{task.category}</span>;
            case "complexity":
              return <span>{formatLevel(task.complexity)}</span>;
            case "deadline":
              return (
                <span className="whitespace-nowrap">
                  {task.deadline ? formatDeadline(task.deadline) : "None"}
                </span>
              );
            case "karma":
              return task.is_verified ? (
                <TaskKarmaChip task={task} />
              ) : (
                <span>—</span>
              );
            default:
              return (
                <span className="flex flex-wrap gap-1.5">
                  <TaskProgressBadge task={task} />
                </span>
              );
          }
        }}
      >
        <THead
          columnOrder={COLUMNS}
          onIconClick={() => {}}
          action={false}
          slNoClassName="hidden"
        />
        {pagination}
        <Blank />
      </Table>
    );
  };

  return (
    <div className="space-y-6">
      <BackLink href="/dashboard/intern" className="mb-2">
        Intern Overview
      </BackLink>
      <PageHeader
        title={
          <>
            Task <span className="text-brand-blue">Tracker</span>
          </>
        }
        description="View your assigned duties and update your progress."
      />

      <div className="flex flex-wrap items-center gap-2">
        <SearchBar
          onSearch={handleSearch}
          placeholder="Search tasks"
          size="md"
          showButton={false}
          className="w-full sm:max-w-xs"
        />
        <FilterSelect
          label="Status"
          allLabel="Status: All Statuses"
          options={EDITABLE_STATUSES.map((status) => ({
            label: formatTaskStatus(status),
            value: status,
          }))}
          value={statusFilter}
          onChange={setStatusFilter}
          className={FILTER_CLASS}
        />
        <FilterSelect
          label="Layout"
          allLabel="View: Board"
          options={[{ label: "View: Table", value: "table" }]}
          value={view === "table" ? "table" : ""}
          onChange={(value) => setView(value === "table" ? "table" : "board")}
          className={FILTER_CLASS}
        />
      </div>

      {renderTasks()}

      <TaskDetailDialog
        task={selectedTask}
        onClose={() => setSelectedTaskId(null)}
        onStatusChange={handleStatusChange}
        onEditSubmission={(task) => setSubmission({ task, status: null })}
        isStatusUpdating={updateStatusMutation.isPending}
      />

      <SubmitDeliverableDialog
        submission={submission}
        onClose={() => setSubmission(null)}
      />
    </div>
  );
}
