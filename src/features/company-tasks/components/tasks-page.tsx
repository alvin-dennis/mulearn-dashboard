"use client";

import { Edit2, MoreVertical, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  useCompanyTasks,
  useDeleteCompanyTask,
} from "../hooks/use-company-tasks";
import type { CompanyTask, TaskTemplate } from "../types/tasks.types";
import { CreateTaskModal } from "./create-task-modal";
import { TaskDetailModal } from "./task-detail-modal";
import { TaskTemplatesModal } from "./task-templates-list";

export function CompanyTasksPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<CompanyTask | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<CompanyTask | null>(null);
  const [templateToUse, setTemplateToUse] = useState<TaskTemplate | null>(null);
  const [isSelectTemplateOpen, setIsSelectTemplateOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState<number>(1);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const { mutate: deleteTask, isPending: isDeleting } = useDeleteCompanyTask();

  // Queries for tab counts (using per_page: 1 to get exact backend pagination count)
  const { data: allCountData } = useCompanyTasks({
    page: 1,
    per_page: 1,
  });
  const { data: approvedCountData } = useCompanyTasks({
    approval_status: "approved",
    page: 1,
    per_page: 1,
  });
  const { data: pendingCountData } = useCompanyTasks({
    approval_status: "pending",
    page: 1,
    per_page: 1,
  });
  const { data: changesRequestedCountData } = useCompanyTasks({
    approval_status: "changes_requested",
    page: 1,
    per_page: 1,
  });
  const { data: rejectedCountData } = useCompanyTasks({
    approval_status: "rejected",
    page: 1,
    per_page: 1,
  });

  // Active query for currently selected status tab & page
  const {
    data: displayData,
    isLoading: isFirstLoad,
    isPlaceholderData,
    error,
    refetch,
  } = useCompanyTasks({
    approval_status:
      statusFilter === "all"
        ? undefined
        : (statusFilter as
            | "approved"
            | "pending"
            | "rejected"
            | "changes_requested"),
    page: page,
    per_page: 10,
  });

  // biome-ignore lint/suspicious/noExplicitAny: API helper
  const getTasksArray = (res: any): CompanyTask[] => {
    if (!res) return [];
    if (Array.isArray(res)) return res;
    return res.data || res.results || [];
  };

  const tasks = getTasksArray(displayData);
  const pagination = displayData?.pagination;
  // An empty previous tab says nothing about the one being loaded.
  const isLoading = isFirstLoad || (isPlaceholderData && tasks.length === 0);

  const normalizeStatus = (
    status?: string,
  ): "pending" | "approved" | "rejected" | "changes_requested" => {
    if (!status) return "pending";
    const lower = status.toLowerCase();
    if (lower === "approved") return "approved";
    if (lower === "rejected") return "rejected";
    if (lower === "changes_requested" || lower === "changes requested")
      return "changes_requested";
    return "pending";
  };

  // Left out while a count is loading or failed, so it never reads as 0.
  const tabLabel = (label: string, res: typeof allCountData) => {
    const count = res?.pagination?.count ?? res?.pagination?.total;
    return count === undefined ? label : `${label} (${count})`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Company Tasks
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your community tasks and track admin approval.
          </p>
        </div>
        {statusFilter !== "templates" && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="shrink-0 gap-2">
                <Plus className="h-4 w-4" />
                Create Task
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => {
                  setTaskToEdit(null);
                  setTemplateToUse(null);
                  setIsCreateModalOpen(true);
                }}
              >
                Create New Task
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setIsSelectTemplateOpen(true)}>
                Use Template
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <Tabs
        defaultValue="all"
        value={statusFilter}
        onValueChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        className="w-full"
      >
        <TabsList className="scrollbar-none w-full justify-start overflow-x-auto lg:w-fit">
          <TabsTrigger value="all">{tabLabel("All", allCountData)}</TabsTrigger>
          <TabsTrigger value="approved">
            {tabLabel("Approved", approvedCountData)}
          </TabsTrigger>
          <TabsTrigger value="pending">
            {tabLabel("Pending", pendingCountData)}
          </TabsTrigger>
          <TabsTrigger value="changes_requested">
            {tabLabel("Changes", changesRequestedCountData)}
          </TabsTrigger>
          <TabsTrigger value="rejected">
            {tabLabel("Rejected", rejectedCountData)}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : error && !displayData ? (
        <QueryErrorState
          title="We couldn't load your tasks"
          error={error}
          onRetry={() => refetch()}
        />
      ) : tasks.length === 0 ? (
        statusFilter === "all" ? (
          <StateDisplay
            variant="no-tasks"
            className="rounded-2xl border border-dashed"
            title="No company tasks yet"
            description="Use Create Task above to send your first one for approval."
          />
        ) : (
          <StateDisplay
            variant="no-results"
            size="sm"
            className="rounded-2xl border border-dashed"
            title="No tasks here"
            description={`None of your tasks are ${statusFilter === "changes_requested" ? "waiting for changes" : statusFilter}.`}
          />
        )
      ) : (
        <>
          <div
            className={cn(
              "grid gap-4 transition-opacity md:grid-cols-2 xl:grid-cols-3",
              isPlaceholderData && "opacity-60",
            )}
            aria-busy={isPlaceholderData}
          >
            {tasks.map((task: CompanyTask) => (
              <Card key={task.id} className="flex flex-col h-full">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1">
                      <CardTitle
                        className="text-base line-clamp-1"
                        title={task.title}
                      >
                        {task.title}
                      </CardTitle>
                      <CardDescription className="text-xs font-medium text-primary">
                        {task.hashtag}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge
                        variant={
                          normalizeStatus(task.approval_status) === "approved"
                            ? "default"
                            : normalizeStatus(task.approval_status) ===
                                "rejected"
                              ? "destructive"
                              : normalizeStatus(task.approval_status) ===
                                  "changes_requested"
                                ? "warning"
                                : "secondary"
                        }
                        className="capitalize"
                      >
                        {task.approval_status.replace("_", " ").toLowerCase()}
                      </Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            className="h-8 w-8 p-0 shrink-0"
                          >
                            <span className="sr-only">Open menu</span>
                            <MoreVertical className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setTaskToEdit(task);
                              setIsCreateModalOpen(true);
                            }}
                          >
                            <Edit2 className="mr-2 h-4 w-4" />
                            <span>Edit Task</span>
                          </DropdownMenuItem>
                          {normalizeStatus(task.approval_status) ===
                            "pending" && (
                            <DropdownMenuItem
                              onClick={() => setTaskToDelete(task)}
                              disabled={isDeleting}
                              className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              <span>Delete Task</span>
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between space-y-4">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {task.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-auto pt-4 border-t border-border/50">
                    <Badge variant="outline" className="text-xs">
                      Karma: {task.karma}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {task.type}
                    </Badge>
                    {task.active && <Badge variant="success">Active</Badge>}
                    <Button
                      variant="secondary"
                      size="sm"
                      className="ml-auto h-7 text-xs"
                      onClick={() => setSelectedTaskId(task.id)}
                    >
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination Controls */}
          {pagination && pagination.total_pages > 1 && (
            <Pagination
              currentPage={page}
              totalPages={pagination.total_pages}
              perPage={10}
              totalCount={pagination.count ?? pagination.total}
              onPageChange={setPage}
              disabled={isPlaceholderData}
            />
          )}
        </>
      )}

      <CreateTaskModal
        open={isCreateModalOpen}
        onOpenChange={(open) => {
          setIsCreateModalOpen(open);
          if (!open) {
            setTaskToEdit(null);
            setTemplateToUse(null);
          }
        }}
        taskToEdit={taskToEdit}
        templateToUse={templateToUse}
      />
      <TaskTemplatesModal
        open={isSelectTemplateOpen}
        onOpenChange={setIsSelectTemplateOpen}
        onSelect={(template) => {
          setIsSelectTemplateOpen(false);
          setTemplateToUse(template);
          setIsCreateModalOpen(true);
        }}
      />
      <ConfirmDialog
        open={taskToDelete !== null}
        onOpenChange={(open) => !open && setTaskToDelete(null)}
        variant="destructive"
        title={`Delete ${taskToDelete?.title ?? "this task"}?`}
        description="The task and its approval request are removed. This can't be undone."
        isPending={isDeleting}
        onConfirm={() => {
          if (!taskToDelete) return;
          deleteTask(taskToDelete.id, {
            onSuccess: () => setTaskToDelete(null),
          });
        }}
      />
      <TaskDetailModal
        taskId={selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
      />
    </div>
  );
}
