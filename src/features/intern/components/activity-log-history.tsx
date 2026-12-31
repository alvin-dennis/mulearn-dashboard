"use client";

import { Calendar, Search } from "lucide-react";
import { useEffect, useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDebounce } from "@/hooks/use-debounce";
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
import { KarmaHistory } from "./karma-history";
import { TaskKarmaChip } from "./task-state-badge";

type TFilterType = "all" | "timesheet" | "review" | "task";
type TFilterStatus =
  | "all"
  | "SUBMITTED"
  | "MISSING"
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "COMPLETED";

const TIMESHEET_STATUSES = [
  { value: "SUBMITTED", label: "Submitted" },
  { value: "MISSING", label: "Missing" },
] as const;
const REVIEW_STATUSES = [
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
] as const;
const TASK_STATUSES = [{ value: "COMPLETED", label: "Completed" }] as const;

/** Status filter options per type (timesheet mode filters server-side). */
const STATUS_OPTIONS: Record<
  TFilterType,
  ReadonlyArray<{ value: Exclude<TFilterStatus, "all">; label: string }>
> = {
  all: [...TIMESHEET_STATUSES, ...REVIEW_STATUSES, ...TASK_STATUSES],
  timesheet: TIMESHEET_STATUSES,
  review: REVIEW_STATUSES,
  task: TASK_STATUSES,
};

export function QuestLogHistory() {
  const [page, setPage] = useState(1);
  const perPage = 10;

  const [selectedItem, setSelectedItem] = useState<UnifiedActivity | null>(
    null,
  );

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery.trim(), 400);
  const [filterType, setFilterType] = useState<TFilterType>("all");
  const [filterStatus, setFilterStatus] = useState<TFilterStatus>("all");

  // "Timesheets" filter pages through the intern's full history on the
  // server, so entries older than the latest 100 stay reachable.
  const isTimesheetMode = filterType === "timesheet";

  const { data: timesheetHistory, isLoading: isTimesheetLoading } =
    useTimesheetHistory(
      { page: 1, perPage: 100 },
      { enabled: !isTimesheetMode },
    );
  const {
    data: pagedTimesheets,
    isLoading: isPagedLoading,
    isFetching: isPagedFetching,
  } = useTimesheetHistory(
    {
      page,
      perPage,
      search: debouncedSearch || undefined,
      sortBy: "-entry_date",
    },
    { enabled: isTimesheetMode },
  );
  const { data: monthlyReviews, isLoading: isMonthlyLoading } =
    useMonthlyReviewHistory({ page: 1, perPage: 100 });
  const { data: myTasks, isLoading: isTasksLoading } = useInternTasks({
    page: 1,
    perPage: 100,
  });

  // Reset to the first page whenever the view or query changes.
  // biome-ignore lint/correctness/useExhaustiveDependencies: reset on filter/search change only
  useEffect(() => {
    setPage(1);
  }, [filterType, filterStatus, debouncedSearch]);

  const isLoading = isTimesheetMode
    ? isPagedLoading
    : isTimesheetLoading || isMonthlyLoading || isTasksLoading;

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Spinner className="w-8 h-8 text-primary" />
      </div>
    );
  }

  const timesheets = timesheetHistory?.data || [];
  const reviews = monthlyReviews?.data || [];
  const tasks = myTasks?.data || [];
  const completedTasks = tasks.filter((t) => t.status === "COMPLETED");

  const allActivities: UnifiedActivity[] = [
    ...timesheets.map(timesheetToActivity),
    ...reviews.map(monthlyReviewToActivity),
    ...completedTasks.map(
      (task): UnifiedActivity => ({
        id: task.id,
        type: "completed_task",
        title: `Task Completed: ${task.title}`,
        description: task.description || "",
        dateStr: formatDateWithTime(task.updated_at || task.created_at),
        rawDate: task.updated_at
          ? new Date(task.updated_at)
          : new Date(task.created_at),
        status: "COMPLETED",
        karma: task.karma_awarded ?? 0,
        raw: task,
      }),
    ),
  ].sort((a, b) => b.rawDate.getTime() - a.rawDate.getTime());

  const filteredActivities = allActivities.filter((activity) => {
    const matchesSearch =
      activity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      activity.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType =
      filterType === "all" ||
      (filterType === "review" && activity.type === "monthly_review") ||
      (filterType === "task" && activity.type === "completed_task");

    const matchesStatus =
      filterStatus === "all" || activity.status === filterStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  const serverActivities = (pagedTimesheets?.data ?? []).map(
    timesheetToActivity,
  );

  const totalPages = isTimesheetMode
    ? pagedTimesheets?.pagination.totalPages || 1
    : Math.ceil(filteredActivities.length / perPage) || 1;
  const paginatedActivities = isTimesheetMode
    ? serverActivities
    : filteredActivities.slice((page - 1) * perPage, page * perPage);
  const hasAnyActivity = isTimesheetMode
    ? (pagedTimesheets?.pagination.count ?? 0) > 0 || !!debouncedSearch
    : allActivities.length > 0;

  return (
    <div className="flex-1 space-y-4 mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Activity Log</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            See what you submitted, read reviewer notes and edit anything that
            was rejected.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-card/20 backdrop-blur-md p-4 rounded-xl border border-border/20">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={
              isTimesheetMode
                ? "Search by date (YYYY-MM-DD) or status..."
                : "Search by title or description..."
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-background/40 border-border/40 focus-visible:ring-brand-blue"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="w-full sm:w-44">
            <Select
              value={filterType}
              onValueChange={(val) => {
                setFilterType(val as TFilterType);
                setFilterStatus("all");
              }}
            >
              <SelectTrigger className="w-full bg-background/40 border-border/40 font-medium text-xs">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                className="bg-card font-bold border-border/60"
              >
                <SelectItem value="all" className="text-xs">
                  All Types
                </SelectItem>
                <SelectItem value="timesheet" className="text-xs">
                  Timesheets
                </SelectItem>
                <SelectItem value="review" className="text-xs">
                  Monthly Reviews
                </SelectItem>
                <SelectItem value="task" className="text-xs">
                  Tasks
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {!isTimesheetMode && (
            <div className="w-full sm:w-44">
              <Select
                value={filterStatus}
                onValueChange={(val) => setFilterStatus(val as TFilterStatus)}
              >
                <SelectTrigger className="w-full bg-background/40 border-border/40 font-medium text-xs">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  className="bg-card font-bold border-border/60"
                >
                  <SelectItem value="all" className="text-xs">
                    All Statuses
                  </SelectItem>
                  {STATUS_OPTIONS[filterType].map((opt) => (
                    <SelectItem
                      key={opt.value}
                      value={opt.value}
                      className="text-xs"
                    >
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </div>

      {filterType === "all" && (
        <p className="text-xs text-muted-foreground">
          Showing recent activity. Filter by Timesheets to browse your full
          timesheet history.
        </p>
      )}

      <div className="space-y-4">
        <Card className="border-border/40 bg-card/40 backdrop-blur-md overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/10 border-b border-border/20 hover:bg-transparent">
                <TableHead className="font-semibold text-xs text-muted-foreground pl-6 py-3">
                  Activity
                </TableHead>
                <TableHead className="font-semibold text-xs text-muted-foreground py-3">
                  Submitted
                </TableHead>
                <TableHead className="font-semibold text-xs text-muted-foreground py-3 hidden md:table-cell">
                  Description
                </TableHead>
                <TableHead className="font-semibold text-xs text-muted-foreground pr-6 py-3 text-right">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedActivities.map((activity) => (
                <TableRow
                  key={`${activity.type}-${activity.id}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedItem(activity)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedItem(activity);
                    }
                  }}
                  className="border-b border-border/10 transition-all cursor-pointer hover:bg-muted/20 focus:ring-2 focus:ring-ring focus:outline-none"
                >
                  <TableCell className="pl-6 py-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-brand-blue shrink-0" />
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-bold text-foreground">
                          {activity.title}
                        </span>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1">
                          {activity.type === "completed_task" && (
                            <TaskKarmaChip task={activity.raw as TInternTask} />
                          )}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-4 text-xs font-medium text-muted-foreground whitespace-nowrap">
                    {activity.dateStr}
                  </TableCell>
                  <TableCell className="py-4 text-xs font-medium text-muted-foreground hidden md:table-cell max-w-xs truncate">
                    {activity.description || (
                      <span className="italic text-muted-foreground/40">
                        No description provided.
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="pr-6 py-4 text-right">
                    <div className="flex justify-end items-center">
                      {getActivityBadge(activity)}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {paginatedActivities.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center py-12 text-sm text-muted-foreground"
                  >
                    {hasAnyActivity
                      ? "Nothing matches your search or filters."
                      : "No activity yet. Submit a timesheet or task to see it here."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>

        {totalPages > 1 && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            perPage={perPage}
            totalCount={
              isTimesheetMode
                ? pagedTimesheets?.pagination.count
                : filteredActivities.length
            }
            onPageChange={setPage}
            disabled={isTimesheetMode && isPagedFetching}
          />
        )}
      </div>

      <KarmaHistory />

      <ActivityDetailDialog
        selectedItem={selectedItem}
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
}
