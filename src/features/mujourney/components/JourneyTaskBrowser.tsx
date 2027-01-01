"use client";

import { X, Zap } from "lucide-react";
import dynamic from "next/dynamic";
import { type ReactNode, useMemo, useState } from "react";
import { NumberedPagination } from "@/components/dashboard/table/numbered-pagination";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StateDisplay } from "@/components/ui/state-display";
import { chipColor } from "@/lib/chip-colors";
import { cn } from "@/lib/utils";
import type { TaskListPublic } from "../schemas";
import {
  describeLevel,
  filterTasks,
  formatKarma,
  groupTasksByLevel,
  pickStartingLevel,
  type TaskStatusFilter,
} from "../utils/journey-tasks";
import { decodeUnicodeEscapes } from "../utils/markdown";
import { LevelMap } from "./LevelMap";

const TaskDetailPanel = dynamic(() =>
  import("./TaskDetailPanel").then((mod) => ({
    default: mod.TaskDetailPanel,
  })),
);

const STATUS_LABELS: Record<TaskStatusFilter, string> = {
  all: "All",
  incomplete: "Not started",
  completed: "Done",
};

const NOOP = () => {};

interface JourneyTaskBrowserProps {
  tasks: TaskListPublic[];
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  /** Shows the level map and lists one level at a time. */
  showLevelMap?: boolean;
  userLevel?: number;
  /** Off for visitors, who have no progress to show. */
  showStatus?: boolean;
  initialStatus?: TaskStatusFilter;
  /** Hides the submit steps, e.g. on another member's journey. */
  readOnly?: boolean;
  /** Why there are no tasks at all, before any search or filter. */
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
}

function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={`Remove filter: ${label}`}
      onClick={onRemove}
      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-brand-blue/10 px-3 py-1 text-xs font-medium text-brand-blue outline-none hover:bg-brand-blue/20 focus-visible:ring-2 focus-visible:ring-ring"
    >
      {label}
      <X className="size-3" />
    </button>
  );
}

export function JourneyTaskBrowser({
  tasks,
  isLoading = false,
  error,
  onRetry,
  showLevelMap = false,
  userLevel,
  showStatus = true,
  initialStatus = "all",
  readOnly = false,
  emptyTitle,
  emptyDescription,
  emptyAction,
}: JourneyTaskBrowserProps) {
  const [search, setSearch] = useState("");
  // Changing the key empties the search box, which keeps its own text.
  const [searchKey, setSearchKey] = useState(0);
  const [status, setStatus] = useState<TaskStatusFilter>(initialStatus);
  // undefined: not picked yet, so start at the learner's level. null: all levels.
  const [selectedLevel, setSelectedLevel] = useState<string | null>();
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [openTask, setOpenTask] = useState<TaskListPublic | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const levels = useMemo(
    () => (showLevelMap ? groupTasksByLevel(tasks) : []),
    [showLevelMap, tasks],
  );
  // A search looks through every level, so none is active while searching.
  const activeLevel =
    search || selectedLevel === null
      ? undefined
      : (levels.find((level) => level.key === selectedLevel) ??
        pickStartingLevel(levels, userLevel));

  const visibleTasks = useMemo(
    () => filterTasks(activeLevel?.tasks ?? tasks, { status, search }),
    [activeLevel, tasks, status, search],
  );

  const totalPages = Math.max(Math.ceil(visibleTasks.length / perPage), 1);
  const currentPage = Math.min(page, totalPages);
  const pageTasks = visibleTasks.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage,
  );
  const rows: Data[] = pageTasks.map((task, index) => ({
    id: `${task.id}-${index}`,
    index,
    title: decodeUnicodeEscapes(task.title),
  }));

  const columns = [
    { column: "title", Label: "Task", isSortable: false },
    { column: "ig", Label: "Interest Group", isSortable: false },
    { column: "karma", Label: "Karma", isSortable: false },
    { column: "hashtag", Label: "Hashtag", isSortable: false },
    ...(showStatus
      ? [{ column: "status", Label: "Status", isSortable: false }]
      : []),
  ];

  const renderCell = (column: string, row: Data) => {
    const task = pageTasks[Number(row.index)];
    if (!task) return null;
    switch (column) {
      case "title": {
        const details = [
          activeLevel ? null : describeLevel(task.level).title,
          task.event,
        ].filter(Boolean);
        return (
          <div className="min-w-0">
            <p className="font-semibold text-foreground">{row.title}</p>
            {details.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {details.join(" · ")}
              </p>
            )}
          </div>
        );
      }
      case "ig":
        return task.ig ? (
          <span
            className={cn(
              "inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold",
              chipColor(task.ig),
            )}
          >
            {task.ig}
          </span>
        ) : (
          <span>General Tasks</span>
        );
      case "karma":
        return (
          <Badge variant="warning" className="gap-1">
            <Zap className="size-3" />
            {formatKarma(task)}
          </Badge>
        );
      case "hashtag":
        return <span className="break-all">{task.hashtag || "-"}</span>;
      case "status":
        return (
          <Badge variant={task.completed ? "success" : "secondary"}>
            {STATUS_LABELS[task.completed ? "completed" : "incomplete"]}
          </Badge>
        );
      default:
        return null;
    }
  };

  const clearSearch = () => {
    setSearch("");
    setSearchKey((key) => key + 1);
  };

  const clearFilters = () => {
    clearSearch();
    setStatus("all");
    setSelectedLevel(null);
    setPage(1);
  };

  const isFiltered = search !== "" || status !== "all";
  const isEmpty = !isLoading && !error && visibleTasks.length === 0;
  const tasksLeft = activeLevel
    ? activeLevel.tasks.length - activeLevel.doneCount
    : 0;

  return (
    <div className="space-y-4">
      {levels.length > 0 && (
        <LevelMap
          levels={levels}
          activeKey={activeLevel?.key}
          userLevel={userLevel}
          showProgress={showStatus}
          onSelect={(key) => {
            // Clicking the open level again goes back to all levels.
            setSelectedLevel(key === activeLevel?.key ? null : key);
            clearSearch();
            setPage(1);
          }}
        />
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar
          key={searchKey}
          size="md"
          showButton={false}
          className="sm:max-w-md"
          inputClassName="rounded-full"
          placeholder="Search by title, hashtag, type, IG, channel, level"
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
        />
        {showStatus && (
          <Select
            value={status}
            onValueChange={(value) => {
              setStatus(value as TaskStatusFilter);
              setPage(1);
            }}
          >
            <SelectTrigger
              aria-label="Filter tasks by status"
              className="shrink-0 rounded-full px-4 data-[size=default]:h-10"
            >
              <span>
                Filter by: <SelectValue />
              </span>
            </SelectTrigger>
            <SelectContent>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {(activeLevel || status !== "all") && (
        <div className="flex flex-wrap items-center gap-2">
          {activeLevel && (
            <FilterChip
              label={activeLevel.title}
              onRemove={() => {
                setSelectedLevel(null);
                setPage(1);
              }}
            />
          )}
          {status !== "all" && (
            <FilterChip
              label={STATUS_LABELS[status]}
              onRemove={() => {
                setStatus("all");
                setPage(1);
              }}
            />
          )}
          <button
            type="button"
            onClick={clearFilters}
            className="cursor-pointer rounded-full px-2 py-1 text-xs font-medium text-brand-blue outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Clear all
          </button>
        </div>
      )}

      {activeLevel && (
        <div>
          <h2 className="text-lg font-bold">
            {activeLevel.title}
            {activeLevel.subName && ` · ${activeLevel.subName}`}
          </h2>
          {showStatus && (
            <p className="text-sm text-muted-foreground">
              {tasksLeft === 0
                ? "Every task in this level is done"
                : `${tasksLeft} ${tasksLeft === 1 ? "task" : "tasks"} left in this level`}
            </p>
          )}
        </div>
      )}

      {isEmpty ? (
        isFiltered ? (
          <StateDisplay
            variant="no-results"
            title="No tasks match these filters"
            description="Try another level or clear the filters."
            action={
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <StateDisplay
            variant="no-tasks"
            title={emptyTitle}
            description={emptyDescription}
            action={emptyAction}
          />
        )
      ) : (
        <Table
          rows={rows}
          isLoading={isLoading}
          error={error}
          onRetry={onRetry}
          page={currentPage}
          perPage={perPage}
          columnOrder={columns}
          slNoCellClassName="hidden"
          id={["id"]}
          customCellRender={renderCell}
          customActionRender={(row) => (
            <Button
              variant="outline"
              size="sm"
              aria-label={`View ${row.title}`}
              onClick={() => {
                setOpenTask(pageTasks[Number(row.index)] ?? null);
                setIsPanelOpen(true);
              }}
            >
              View
            </Button>
          )}
        >
          <THead
            columnOrder={columns}
            onIconClick={NOOP}
            action
            slNoClassName="hidden"
          />
          <NumberedPagination
            currentPage={currentPage}
            totalCount={visibleTasks.length}
            perPage={perPage}
            onPageChange={setPage}
            onPerPageChange={(value) => {
              setPerPage(value);
              setPage(1);
            }}
          />
        </Table>
      )}

      <TaskDetailPanel
        task={openTask}
        isOpen={isPanelOpen}
        readOnly={readOnly}
        onClose={() => setIsPanelOpen(false)}
      />
    </div>
  );
}
