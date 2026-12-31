"use client";

import { Check, History, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { useTaskHistory } from "../hooks/use-ig-tasks";
import {
  TASK_AUDIT_ACTION_LABELS,
  TASK_AUDIT_ACTION_TYPES,
  type TaskAuditActionType,
  type TaskHistoryItem,
} from "../schemas/ig-tasks.schema";

const ACTION_META: Record<
  string,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  TASK_CREATE: { label: "Created", icon: Plus },
  TASK_UPDATE: { label: "Updated", icon: Pencil },
  TASK_RESUBMIT: { label: "Resubmitted", icon: RefreshCw },
  TASK_REVIEW: { label: "Reviewed", icon: Check },
  TASK_DELETE: { label: "Deleted", icon: Trash2 },
};

function formatSnapshotValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "[]";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function getChangedEntries(item: TaskHistoryItem): {
  key: string;
  before: unknown;
  after: unknown;
}[] {
  const oldData = item.old_data ?? {};
  const newData = item.new_data ?? {};
  const keys = Array.from(
    new Set([...Object.keys(oldData), ...Object.keys(newData)]),
  );
  return keys
    .filter(
      (key) => JSON.stringify(oldData[key]) !== JSON.stringify(newData[key]),
    )
    .map((key) => ({ key, before: oldData[key], after: newData[key] }));
}

function formatAuditTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function HistoryTimelineItem({ item }: { item: TaskHistoryItem }) {
  const meta = ACTION_META[item.action_type] ?? {
    label: item.action_type,
    icon: History,
  };
  const Icon = meta.icon;
  const changes = getChangedEntries(item);
  const formattedDate = formatAuditTimestamp(item.created_at);

  return (
    <li className="group relative pb-6 pl-12 last:pb-0">
      <span
        className="absolute top-8 bottom-0 left-4 w-0.5 -translate-x-1/2 bg-brand-blue/20 group-last:hidden"
        aria-hidden="true"
      />
      <span className="absolute top-0 left-0 flex size-8 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
        <Icon className="size-4" />
      </span>

      <div className="space-y-1.5 pt-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <p className="text-sm font-semibold">{meta.label}</p>
          <span className="text-xs text-muted-foreground">{formattedDate}</span>
        </div>

        {item.actor?.full_name && (
          <p className="text-sm text-muted-foreground">
            {item.actor.full_name}
          </p>
        )}

        {item.remarks && (
          <blockquote className="text-sm whitespace-pre-wrap text-muted-foreground wrap-anywhere before:content-['“'] after:content-['”']">
            {item.remarks}
          </blockquote>
        )}

        {changes.length > 0 && (
          <div className="space-y-1">
            <p className="text-xs font-semibold">Changes</p>
            <dl className="space-y-1 text-xs">
              {changes.map(({ key, before, after }) => (
                <div
                  key={key}
                  className="grid grid-cols-[minmax(90px,auto)_1fr] gap-x-2"
                >
                  <dt className="font-medium text-muted-foreground capitalize">
                    {key.replace(/_/g, " ")}
                  </dt>
                  <dd className="min-w-0 break-words text-foreground">
                    {item.old_data && key in item.old_data ? (
                      <>
                        <span className="line-through text-muted-foreground">
                          {formatSnapshotValue(before)}
                        </span>
                        <span className="mx-1.5 text-muted-foreground">→</span>
                      </>
                    ) : null}
                    <span className="font-medium">
                      {formatSnapshotValue(after)}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </li>
  );
}

interface TaskHistoryDrawerProps {
  taskId: string | null;
  taskTitle?: string;
  taskHashtag?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TaskHistoryDrawer({
  taskId,
  taskTitle,
  taskHashtag,
  open,
  onOpenChange,
}: TaskHistoryDrawerProps) {
  const [actionType, setActionType] = useState<TaskAuditActionType | "all">(
    "all",
  );
  const [page, setPage] = useState(1);

  // Reset filter/page whenever the inspected task changes.
  // biome-ignore lint/correctness/useExhaustiveDependencies: reset drawer state on task change
  useEffect(() => {
    setActionType("all");
    setPage(1);
  }, [taskId]);

  const { data, isLoading, isError, error, refetch } = useTaskHistory(
    open ? taskId : null,
    {
      action_type: actionType === "all" ? undefined : actionType,
      pageIndex: page,
      perPage: 20,
      sortBy: "-created_at",
    },
    { enabled: open && Boolean(taskId) },
  );

  const entries = data?.data ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setActionType("all");
          setPage(1);
        }
        onOpenChange(next);
      }}
    >
      <SheetContent className="w-full gap-0 overflow-hidden p-0 text-foreground sm:max-w-lg">
        <SheetHeader className="shrink-0 border-b border-border py-5 pr-14 pl-6">
          <SheetTitle className="text-lg wrap-anywhere">
            Audit history{taskTitle && ": "}
            {taskTitle && <span>{taskTitle}</span>}
          </SheetTitle>
          <SheetDescription>
            {taskHashtag || "Every edit, resubmission, review and deletion."}
          </SheetDescription>
        </SheetHeader>

        <div className="flex items-center justify-between gap-3 px-6 pt-4">
          <Select
            value={actionType}
            onValueChange={(val) => {
              setActionType(val as TaskAuditActionType | "all");
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[190px]" aria-label="Filter by action">
              <SelectValue placeholder="Filter by action" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              {TASK_AUDIT_ACTION_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {TASK_AUDIT_ACTION_LABELS[type]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {data && (
            <span className="text-xs text-muted-foreground">
              {data.totalItems} {data.totalItems === 1 ? "entry" : "entries"}
            </span>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          {isLoading ? (
            <div className="space-y-6" aria-busy="true">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="size-8 shrink-0 rounded-full" />
                  <div className="flex-1 space-y-2 pt-1">
                    <Skeleton className="h-4 w-1/3 rounded-full" />
                    <Skeleton className="h-4 w-2/3 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            <QueryErrorState
              title="Failed to load audit history."
              error={error}
              onRetry={() => refetch()}
            />
          ) : entries.length === 0 ? (
            <StateDisplay
              variant="no-results"
              size="sm"
              title="No history entries found"
              description={
                actionType === "all"
                  ? "No audit logs have been recorded for this task yet."
                  : "Try selecting a different action filter."
              }
            />
          ) : (
            <ol className="space-y-0">
              {entries.map((entry) => (
                <HistoryTimelineItem key={entry.id} item={entry} />
              ))}
            </ol>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-6 py-4">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <span className="text-xs text-muted-foreground">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
