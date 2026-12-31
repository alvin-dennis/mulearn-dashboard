"use client";

import { CalendarDays, CircleCheck, Clock, Eye } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import { RowActionButton } from "@/components/dashboard/table/row-action-button";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import Table from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import { PageHeader } from "@/components/ui/page-header";
import { StateDisplay } from "@/components/ui/state-display";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useInternTasks,
  useMonthlyReviewHistory,
  useTimesheetHistory,
} from "../hooks/use-intern";
import type { TInternTask } from "../types";
import { formatDateWithTime } from "../utils/intern-helpers";
import {
  ActivityDetailDialog,
  getActivityBadge,
  monthlyReviewToActivity,
  timesheetToActivity,
  type UnifiedActivity,
} from "./activity-detail-dialog";
import { KarmaTimeline } from "./karma-timeline";
import { TaskKarmaChip } from "./task-state-badge";

const TIMESHEET_STATUSES = [
  { value: "SUBMITTED", label: "Submitted" },
  { value: "MISSING", label: "Missing" },
];
const REVIEW_STATUSES = [
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];
const TASK_STATUSES = [{ value: "COMPLETED", label: "Completed" }];

const TYPES = [
  { value: "timesheet", label: "Timesheets" },
  { value: "review", label: "Monthly Reviews" },
  { value: "task", label: "Tasks" },
];

/** Status filter options per type (timesheet mode filters server-side). */
const STATUS_OPTIONS: Record<string, { value: string; label: string }[]> = {
  "": [...TIMESHEET_STATUSES, ...REVIEW_STATUSES, ...TASK_STATUSES],
  review: REVIEW_STATUSES,
  task: TASK_STATUSES,
};

const ICONS = {
  timesheet: Clock,
  monthly_review: CalendarDays,
  completed_task: CircleCheck,
};

const COLUMNS = [
  { column: "title", Label: "Submission", isSortable: false },
  { column: "submitted", Label: "Date", isSortable: false },
  { column: "status", Label: "Status", isSortable: false },
];

const FILTER_CLASS = "w-auto rounded-full sm:w-auto";

const rowId = (activity: UnifiedActivity) => `${activity.type}-${activity.id}`;

export function QuestLogHistory() {
  return (
    <div className="space-y-6">
      <BackLink href="/dashboard/intern" className="mb-2">
        Intern Overview
      </BackLink>
      <PageHeader
        title={
          <>
            Activity <span className="text-brand-blue">Log</span>
          </>
        }
        description="Review your submissions, check remarks, and edit rejected ones."
      />
      <Tabs defaultValue="submissions" className="gap-4">
        <TabsList className="w-full max-w-none">
          <TabsTrigger value="submissions" className="px-3 sm:px-4">
            Submissions
          </TabsTrigger>
          <TabsTrigger value="karma-history" className="px-3 sm:px-4">
            Karma History
          </TabsTrigger>
        </TabsList>
        <TabsContent value="submissions" className="min-w-0">
          <Submissions />
        </TabsContent>
        <TabsContent value="karma-history" className="min-w-0 space-y-4">
          <KarmaTimeline />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Submissions() {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [selectedItem, setSelectedItem] = useState<UnifiedActivity | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [order, setOrder] = useState("");
  const isOldestFirst = order === "oldest";

  // Every filter change goes back to the first page.
  const change = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  // "Timesheets" pages through the intern's full history on the server, so
  // entries older than the latest 100 stay reachable.
  const isTimesheetMode = type === "timesheet";
  const recentQuery = useTimesheetHistory(
    { page: 1, perPage: 100 },
    { enabled: !isTimesheetMode },
  );
  const pagedQuery = useTimesheetHistory(
    {
      page,
      perPage,
      search: search.trim() || undefined,
      sortBy: isOldestFirst ? "entry_date" : "-entry_date",
    },
    { enabled: isTimesheetMode },
  );
  const reviewQuery = useMonthlyReviewHistory({ page: 1, perPage: 100 });
  const taskQuery = useInternTasks({ page: 1, perPage: 100 });

  const queries = isTimesheetMode
    ? [pagedQuery]
    : [recentQuery, reviewQuery, taskQuery];
  const isLoading = queries.some((query) => query.isLoading);
  const failed = queries.filter((query) => query.error && !query.data);

  const allActivities: UnifiedActivity[] = [
    ...(recentQuery.data?.data ?? []).map(timesheetToActivity),
    ...(reviewQuery.data?.data ?? []).map(monthlyReviewToActivity),
    ...(taskQuery.data?.data ?? [])
      .filter((task) => task.status === "COMPLETED")
      .map(
        (task): UnifiedActivity => ({
          id: task.id,
          type: "completed_task",
          title: `Task Completed: ${task.title}`,
          description: task.description || "",
          dateStr: formatDateWithTime(task.updated_at || task.created_at),
          rawDate: new Date(task.updated_at || task.created_at),
          status: "COMPLETED",
          karma: task.karma_awarded ?? 0,
          raw: task,
        }),
      ),
  ].sort((a, b) =>
    isOldestFirst
      ? a.rawDate.getTime() - b.rawDate.getTime()
      : b.rawDate.getTime() - a.rawDate.getTime(),
  );

  const query = search.trim().toLowerCase();
  const filtered = allActivities.filter(
    (activity) =>
      (activity.title.toLowerCase().includes(query) ||
        activity.description.toLowerCase().includes(query)) &&
      (!type ||
        (type === "review" && activity.type === "monthly_review") ||
        (type === "task" && activity.type === "completed_task")) &&
      (!status || activity.status === status),
  );

  const visible = isTimesheetMode
    ? (pagedQuery.data?.data ?? []).map(timesheetToActivity)
    : filtered.slice((page - 1) * perPage, page * perPage);
  const totalCount = isTimesheetMode
    ? (pagedQuery.data?.pagination.count ?? 0)
    : filtered.length;
  const totalPages = isTimesheetMode
    ? pagedQuery.data?.pagination.totalPages || 1
    : Math.ceil(filtered.length / perPage) || 1;

  const hasFilters = Boolean(query || type || status);
  const isEmpty = !isLoading && failed.length === 0 && visible.length === 0;

  const renderBody = () => {
    if (isEmpty) {
      return hasFilters ? (
        <StateDisplay
          variant="no-results"
          action={
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSearch("");
                setType("");
                setStatus("");
                setPage(1);
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <StateDisplay
          variant="no-tasks"
          title="Nothing here yet"
          description="Submit a timesheet or a task and it shows up."
          action={
            <Button asChild>
              <Link href="/dashboard/intern/timesheet">Timesheet</Link>
            </Button>
          }
        />
      );
    }
    return (
      <Table
        rows={visible.map((activity) => ({ id: rowId(activity) }))}
        isLoading={isLoading}
        error={failed[0]?.error}
        onRetry={() => {
          for (const failedQuery of failed) failedQuery.refetch();
        }}
        page={page}
        perPage={perPage}
        columnOrder={COLUMNS}
        id={["id"]}
        slNoCellClassName="hidden"
        customCellRender={(column, row) => {
          const activity = visible.find((item) => rowId(item) === row.id);
          if (!activity) return null;
          switch (column) {
            case "title":
              return <ActivityTitle activity={activity} />;
            case "submitted":
              return <span>{activity.dateStr}</span>;
            default:
              return getActivityBadge(activity);
          }
        }}
        customActionRender={(row) => {
          const activity = visible.find((item) => rowId(item) === row.id);
          return activity ? (
            <RowActionButton
              icon={Eye}
              label={`View ${activity.title}`}
              onClick={() => setSelectedItem(activity)}
            />
          ) : null;
        }}
      >
        <THead
          columnOrder={COLUMNS}
          onIconClick={() => {}}
          action
          slNoClassName="hidden"
        />
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          perPage={perPage}
          totalCount={totalCount}
          onPageChange={setPage}
          onPerPageChange={(size) => {
            setPerPage(size);
            setPage(1);
          }}
          disabled={isTimesheetMode && pagedQuery.isFetching}
        />
        <Blank />
      </Table>
    );
  };

  return (
    <section aria-label="Submissions" className="space-y-3">
      {!type && (
        <p className="text-sm text-muted-foreground">
          Recent submissions. Pick Timesheets to see every timesheet.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <SearchBar
          size="md"
          showButton={false}
          placeholder={
            isTimesheetMode
              ? "Date (YYYY-MM-DD) or status"
              : "Search submissions"
          }
          value={search}
          onSearch={change(setSearch)}
          className="w-full sm:max-w-xs"
        />
        <FilterSelect
          label="Type"
          value={type}
          onChange={(value) => {
            change(setType)(value);
            setStatus("");
          }}
          options={TYPES}
          allLabel="All Types"
          className={FILTER_CLASS}
        />
        {!isTimesheetMode && (
          <FilterSelect
            label="Status"
            value={status}
            onChange={change(setStatus)}
            options={STATUS_OPTIONS[type]}
            allLabel="All Statuses"
            className={FILTER_CLASS}
          />
        )}
        <FilterSelect
          label="Date"
          value={order}
          onChange={change(setOrder)}
          options={[{ value: "oldest", label: "Oldest first" }]}
          allLabel="Newest first"
          className={FILTER_CLASS}
        />
      </div>

      {renderBody()}

      <ActivityDetailDialog
        selectedItem={selectedItem}
        onClose={() => setSelectedItem(null)}
      />
    </section>
  );
}

function ActivityTitle({ activity }: { activity: UnifiedActivity }) {
  const Icon = ICONS[activity.type];
  return (
    <div className="flex items-start gap-3 text-left">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 space-y-1">
        <p className="font-medium text-foreground wrap-anywhere">
          {activity.title}
        </p>
        <p className="line-clamp-1 max-w-md text-xs text-muted-foreground wrap-anywhere">
          {activity.description || "No description"}
        </p>
        {activity.type === "completed_task" && (
          <TaskKarmaChip task={activity.raw as TInternTask} />
        )}
      </div>
    </div>
  );
}
