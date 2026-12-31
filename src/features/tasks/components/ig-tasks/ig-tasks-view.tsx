"use client";

import { AlertCircle, Edit2, Eye, History, Plus, Trash2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import { RowActionButton } from "@/components/dashboard/table/row-action-button";
import { nextSortState } from "@/components/dashboard/table/sort-cycle";
import Table, { type Data } from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { TaskDetailDialog } from "@/components/task-detail-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FilterSelect } from "@/components/ui/filter-select";
import { PageHeader } from "@/components/ui/page-header";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getClusterStyle } from "@/features/interest-groups/lib/cluster";
import { KarmaBadge } from "@/features/shared";
import { chipColor } from "@/lib/chip-colors";
import { formatShortDate } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import {
  useDeleteIgTask,
  useIgTaskReferences,
  useIgTasks,
  useLeadInterestGroups,
} from "../../hooks/use-ig-tasks";
import type { IgTaskItem } from "../../schemas/ig-tasks.schema";
import {
  TASK_APPROVAL_STATUS_LABELS,
  TASK_APPROVAL_STATUS_STYLES,
  type TaskApprovalStatus,
} from "../../schemas/task-verification.schema";
import { TaskHistoryDrawer } from "../task-history-drawer";
import { IgTaskFormDialog } from "./ig-task-form-dialog";

// Sortable keys strictly match GET /api/v1/dashboard/ig/tasks/ backend support.
const COLUMN_ORDER = [
  { column: "title", Label: "Task", isSortable: true },
  { column: "ig", Label: "Interest Group", isSortable: true },
  { column: "type", Label: "Type", isSortable: true },
  { column: "karma", Label: "Karma", isSortable: true },
  { column: "approval_status", Label: "Status", isSortable: true },
  { column: "updated_at", Label: "Updated", isSortable: true },
];

type StatusFilter = "all" | TaskApprovalStatus;

const STATUS_OPTIONS = (
  ["pending", "changes_requested", "approved", "rejected"] as const
).map((value) => ({ value, label: TASK_APPROVAL_STATUS_LABELS[value] }));

export function IgTasksView() {
  const searchParams = useSearchParams();
  const initialIgId = searchParams.get("ig_id") ?? "all";

  const [statusTab, setStatusTab] = useState<StatusFilter>("all");
  const [igFilter, setIgFilter] = useState<string>(initialIgId);
  const [typeFilter, setTypeFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [sort, setSort] = useState("-created_at");

  const [createOpen, setCreateOpen] = useState(false);
  const [editTask, setEditTask] = useState<IgTaskItem | null>(null);
  const [viewTask, setViewTask] = useState<IgTaskItem | null>(null);
  const [historyTask, setHistoryTask] = useState<IgTaskItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<IgTaskItem | null>(null);

  const { data: leadIgsData, isLoading: igsLoading } = useLeadInterestGroups({
    perPage: 100,
    sortBy: "name",
  });
  const leadIgs = leadIgsData?.data ?? [];
  const hasNoLeadIgs = !igsLoading && leadIgs.length === 0;
  const { data: references } = useIgTaskReferences();
  const taskTypes = references?.types ?? [];

  const { data, isLoading, isPlaceholderData, error, refetch } = useIgTasks({
    approval_status: statusTab === "all" ? undefined : statusTab,
    ig_id: igFilter === "all" ? undefined : igFilter,
    type_id: typeFilter || undefined,
    pageIndex: page,
    perPage,
    search: search.trim() || undefined,
    sortBy: sort || undefined,
  });

  const isTableLoading = isLoading || isPlaceholderData;

  const { mutateAsync: deleteTask, isPending: isDeleting } = useDeleteIgTask();

  // Sync URL query param if navigated from a specific IG detail page.
  useEffect(() => {
    const fromUrl = searchParams.get("ig_id");
    if (fromUrl) {
      setIgFilter(fromUrl);
      setPage(1);
    }
  }, [searchParams]);

  const tasks = isTableLoading ? [] : (data?.data ?? []);
  const totalPages = data?.totalPages ?? 1;
  const totalItems = isTableLoading ? 0 : (data?.totalItems ?? 0);

  const handleSort = (column: string) => {
    setSort((prev) => nextSortState(prev, column));
    setPage(1);
  };

  const tableRows: Data[] = tasks.map((t) => ({
    id: t.id,
    title: t.title,
    hashtag: t.hashtag,
    ig: t.ig ?? "—",
    type: t.type ?? "—",
    karma: t.karma ?? 0,
    approval_status: t.approval_status,
    updated_at: formatShortDate(t.updated_at ?? t.created_at),
  }));

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    await deleteTask(deleteTarget.id);
    setDeleteTarget(null);
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div className="space-y-6">
        <PageHeader
          title={
            <>
              IG <span className="text-brand-blue">Tasks</span>
            </>
          }
          description="Tasks for the groups you lead"
          action={
            <Button
              className="self-start"
              onClick={() => setCreateOpen(true)}
              disabled={hasNoLeadIgs}
            >
              <Plus className="size-4" aria-hidden="true" />
              New Task
            </Button>
          }
        />

        {hasNoLeadIgs && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>You don&apos;t lead a group yet</AlertTitle>
            <AlertDescription>
              To add tasks, ask an admin to give you the IG Lead role for your
              interest group.
            </AlertDescription>
          </Alert>
        )}

        <div>
          <TableTop
            onSearchText={(text) => {
              setSearch(text);
              setPage(1);
            }}
            searchPlaceholder="Search by title or hashtag"
            filters={
              <>
                {leadIgs.length > 1 && (
                  <FilterSelect
                    label="Group"
                    value={igFilter === "all" ? "" : igFilter}
                    onChange={(value) => {
                      setIgFilter(value || "all");
                      setPage(1);
                    }}
                    options={leadIgs.map((ig) => ({
                      value: ig.id,
                      label: `${ig.name} (${ig.code})`,
                    }))}
                    allLabel="All my interest groups"
                  />
                )}
                {taskTypes.length > 0 && (
                  <FilterSelect
                    label="Type"
                    value={typeFilter}
                    onChange={(value) => {
                      setTypeFilter(value);
                      setPage(1);
                    }}
                    options={taskTypes.map((type) => ({
                      value: type.id,
                      label: type.title || type.name || type.id,
                    }))}
                    allLabel="All types"
                  />
                )}
                <FilterSelect
                  label="Status"
                  value={statusTab === "all" ? "" : statusTab}
                  onChange={(value) => {
                    setStatusTab((value || "all") as StatusFilter);
                    setPage(1);
                  }}
                  options={STATUS_OPTIONS}
                  allLabel="All statuses"
                />
              </>
            }
          />

          <Table
            rows={tableRows}
            isLoading={isTableLoading}
            error={error}
            onRetry={() => refetch()}
            emptyMessage={
              search.trim() ||
              typeFilter ||
              statusTab !== "all" ||
              igFilter !== "all"
                ? "No tasks match your filters."
                : "No IG tasks yet."
            }
            page={page}
            perPage={perPage}
            columnOrder={COLUMN_ORDER}
            id={["id"]}
            slNoCellClassName="hidden"
            customCellRender={(column, row) => {
              const item = tasks.find((t) => t.id === String(row.id));
              if (!item) return null;
              if (column === "title") {
                return (
                  <span className="block">
                    <span className="block font-semibold text-foreground wrap-anywhere">
                      {item.title}
                    </span>
                    <span className="block text-xs text-muted-foreground wrap-anywhere">
                      {item.hashtag}
                    </span>
                  </span>
                );
              }
              if (column === "ig" && item.ig) {
                const category = leadIgs.find(
                  ({ id }) => id === item.ig_id,
                )?.category;
                return (
                  <Badge
                    className={
                      getClusterStyle(category ?? "")?.chipClass ??
                      chipColor(item.ig)
                    }
                  >
                    {item.ig}
                  </Badge>
                );
              }
              if (column === "karma") {
                return <KarmaBadge karma={item.karma ?? 0} />;
              }
              if (column === "approval_status") {
                return (
                  <div className="flex flex-col gap-1">
                    <Badge
                      className={cn(
                        "w-fit",
                        TASK_APPROVAL_STATUS_STYLES[item.approval_status],
                        "border-transparent",
                      )}
                    >
                      {TASK_APPROVAL_STATUS_LABELS[item.approval_status]}
                    </Badge>
                    {item.rejection_reason && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <p className="max-w-[180px] cursor-help truncate text-xs text-destructive">
                            {item.rejection_reason}
                          </p>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs bg-card text-foreground border border-border">
                          <p className="text-xs whitespace-pre-wrap">
                            {item.rejection_reason}
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                );
              }
              return null;
            }}
            customActionRender={(row) => {
              const item = tasks.find((t) => t.id === String(row.id));
              if (!item) return null;
              const isApproved = item.approval_status === "approved";

              return (
                <div className="flex items-center justify-center gap-1">
                  <RowActionButton
                    icon={Eye}
                    label="View task details"
                    onClick={() => setViewTask(item)}
                    disabled={isTableLoading}
                  />
                  <RowActionButton
                    icon={Edit2}
                    label="Edit and resubmit task"
                    onClick={() => setEditTask(item)}
                    disabled={isTableLoading}
                  />
                  <RowActionButton
                    icon={History}
                    label="View audit history"
                    onClick={() => setHistoryTask(item)}
                    disabled={isTableLoading}
                  />

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span>
                        <Button
                          variant="plain-destructive"
                          size="icon-sm"
                          onClick={() => setDeleteTarget(item)}
                          disabled={isApproved || isTableLoading}
                          aria-label="Delete task"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent className="bg-card text-foreground border border-border">
                      {isApproved
                        ? "Approved tasks cannot be deleted by IG Leads"
                        : "Delete task"}
                    </TooltipContent>
                  </Tooltip>
                </div>
              );
            }}
          >
            <THead
              columnOrder={COLUMN_ORDER}
              onIconClick={handleSort}
              action={true}
              sort={sort}
              slNoClassName="hidden"
            />
            <div>
              {!isTableLoading && totalItems > 0 && (
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                  perPage={perPage}
                  onPerPageChange={(n) => {
                    setPerPage(n);
                    setPage(1);
                  }}
                  totalCount={totalItems}
                />
              )}
            </div>
            <Blank />
          </Table>
        </div>

        <IgTaskFormDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          defaultIgId={igFilter === "all" ? undefined : igFilter}
        />

        {editTask && (
          <IgTaskFormDialog
            open={Boolean(editTask)}
            onOpenChange={(open) => !open && setEditTask(null)}
            task={editTask}
          />
        )}

        <TaskDetailDialog
          open={Boolean(viewTask)}
          onClose={() => setViewTask(null)}
          task={
            viewTask
              ? {
                  title: viewTask.title,
                  hashtag: viewTask.hashtag,
                  approval_status: viewTask.approval_status,
                  karma: viewTask.karma ?? 0,
                  type: viewTask.type,
                  bonus_karma: viewTask.bonus_karma,
                  usage_count: viewTask.usage_count,
                  description: viewTask.description,
                  skills: viewTask.skills?.map((s) => ({
                    id: s.id,
                    name: s.name,
                  })),
                  rejection_reason: viewTask.rejection_reason,
                  requested_by_name: viewTask.requested_by,
                  requested_at: viewTask.requested_at,
                }
              : null
          }
          description="Details and verification status for this IG task."
        />

        <TaskHistoryDrawer
          taskId={historyTask?.id ?? null}
          taskTitle={historyTask?.title}
          taskHashtag={historyTask?.hashtag}
          open={Boolean(historyTask)}
          onOpenChange={(open) => !open && setHistoryTask(null)}
        />

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
          variant="destructive"
          title={
            deleteTarget
              ? `Delete "${deleteTarget.title}"?`
              : "Delete this task?"
          }
          description="It disappears for learners. Karma already earned stays."
          confirmLabel="Delete task"
          isPending={isDeleting}
          onConfirm={handleConfirmDelete}
        />
      </div>
    </TooltipProvider>
  );
}
