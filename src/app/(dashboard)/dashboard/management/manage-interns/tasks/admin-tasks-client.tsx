"use client";

import { Edit, MessageSquareDot, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import Pagination from "@/components/dashboard/table/pagination";
import Table from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import type { TManageTask, TUpdateTaskPayload } from "@/features/intern";
import {
  EMPTY_COMPLEXITY,
  formatDateOnly,
  getComplexityColor,
  getComplexityError,
  getHashtagError,
  getHashtagPrefix,
  normalizeHashtag,
  TaskKarmaChip,
  TaskStateBadge,
  TeamBadge,
  TeamFilterSelect,
  useCreateTask,
  useDeleteTask,
  useManageInternsList,
  useManageTaskDetail,
  useManageTasks,
  useTaskQuestionnaire,
  useUpdateTask,
} from "@/features/intern";
import { getApiResponseError } from "@/hooks/use-get-error";
import {
  AssignTaskDialog,
  type TaskForm,
} from "./components/assign-task-dialog";
import { EditTaskDialog } from "./components/edit-task-dialog";
import { ReviewTaskDialog } from "./components/review-task-dialog";

// ── Blank form ────────────────────────────────────────────────
const blankForm: TaskForm = {
  title: "",
  description: "",
  category: "",
  acceptance_criteria: "",
  complexity: EMPTY_COMPLEXITY,
  assigned_to: "",
  assigneeName: "",
  assigneeMuid: "",
  team: "",
  teamCode: "",
  hashtag: "",
  deadline: "",
};

/** The complexity fields to send for an edit, or null when nothing changed. */
function getComplexityChanges(
  task: TManageTask,
  { answers, override, overrideReason }: TaskForm["complexity"],
): Partial<TUpdateTaskPayload> | null {
  const saved = task.complexity_answers ?? {};
  const answersChanged = Object.keys(answers).some(
    (key) => answers[key] !== saved[key],
  );
  if (!answersChanged) {
    const savedOverride =
      task.suggested_complexity && task.complexity !== task.suggested_complexity
        ? task.complexity
        : null;
    const reasonChanged =
      override !== null &&
      overrideReason.trim() !== (task.complexity_override_reason ?? "");
    if (override === savedOverride && !reasonChanged) return null;
  }
  return {
    complexity_answers: answersChanged ? answers : undefined,
    // Back to the suggestion: with new answers the server works it out itself.
    complexity:
      override ??
      (answersChanged ? undefined : (task.suggested_complexity ?? undefined)),
    complexity_override_reason: override ? overrideReason.trim() : undefined,
  };
}

// ── Page Component ────────────────────────────────────────────
export function AdminTasksPageClient() {
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 15;
  const [teamFilter, setTeamFilter] = useState("ALL");
  const [includeFormer, setIncludeFormer] = useState(false);
  const [sortBy, setSortBy] = useState<string | undefined>(undefined);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | undefined>(
    undefined,
  );

  const handleSort = (column: string) => {
    if (sortBy === column) {
      if (sortOrder === "asc") {
        setSortOrder("desc");
      } else {
        setSortBy(undefined);
        setSortOrder(undefined);
      }
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
    setPage(1);
  };

  // Dialogs
  const [createOpen, setCreateOpen] = useState(false);
  const [editTask, setEditTask] = useState<TManageTask | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TManageTask | null>(null);
  const [reviewTarget, setReviewTarget] = useState<TManageTask | null>(null);
  const [reviewTaskId, setReviewTaskId] = useState<string | null>(null);
  const {
    data: taskDetail,
    isFetching: isFetchingDetail,
    error: fetchDetailError,
  } = useManageTaskDetail(reviewTaskId || "");

  useEffect(() => {
    if (fetchDetailError) {
      toast.error(
        getApiResponseError(fetchDetailError, {
          fallback: "Failed to fetch task details",
        }),
      );
      setReviewTarget(null);
      setReviewTaskId(null);
    }
  }, [fetchDetailError]);

  // Form state
  const [form, setForm] = useState({ ...blankForm });

  // Fetch onboarded interns for local search
  const { data: internsData, isLoading: isInternsLoading } =
    useManageInternsList({ page: 1, perPage: 1000 });
  const [assigneeQuery, setAssigneeQuery] = useState("");
  const [isAssigneeFocused, setIsAssigneeFocused] = useState(false);

  const internsList = useMemo(() => {
    return (internsData?.data ?? []).filter((item) => !item.is_lead);
  }, [internsData]);

  // Map to InternOption shape — use `user` (user UUID) as `id` for assigned_to
  const filteredAssignees = useMemo(() => {
    const q = assigneeQuery.trim().toLowerCase();
    const list = internsList.filter(
      (item) =>
        !q ||
        item.full_name.toLowerCase().includes(q) ||
        item.muid.toLowerCase().includes(q),
    );
    return list.map((item) => ({
      id: item.user, // user UUID — what the API expects for assigned_to
      full_name: item.full_name,
      muid: item.muid,
      team: item.team?.name,
      teamCode: item.team?.code,
    }));
  }, [internsList, assigneeQuery]);

  const {
    data: tasksData,
    isLoading,
    error: tasksError,
    refetch: refetchTasks,
  } = useManageTasks({
    page,
    perPage,
    search: searchText || undefined,
    // Backend: search covers title/status/category/assignee; sorts by created_at/status.
    team_id: teamFilter === "ALL" ? undefined : teamFilter,
    include_former: includeFormer || undefined,
    sortBy,
    sortOrder,
  });

  // Category is free text now; suggest ones already used on this page.
  const categorySuggestions = useMemo(
    () =>
      [...new Set((tasksData?.data ?? []).map((t) => t.category))]
        .filter(Boolean)
        .sort(),
    [tasksData?.data],
  );

  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask(editTask?.id ?? "");
  const deleteMutation = useDeleteTask();
  const { data: questionnaire } = useTaskQuestionnaire();

  const tasks = tasksData?.data ?? [];

  // Only `status` is a backend sort field among these columns.
  const columnOrder = useMemo(
    () => [
      {
        column: "title",
        Label: "Title",
        isSortable: false,
        width: "min-w-[150px]",
      },
      {
        column: "assigned_to_name",
        Label: "Assigned To",
        isSortable: false,
        width: "min-w-[200px]",
      },
      { column: "team", Label: "Team", isSortable: false, width: "w-28" },
      {
        column: "complexity",
        Label: "Complexity",
        isSortable: false,
        width: "w-28",
      },
      {
        column: "karma_awarded",
        Label: "Karma",
        isSortable: false,
        width: "w-28",
      },
      { column: "status", Label: "Status", isSortable: true, width: "w-40" },
      {
        column: "deadline",
        Label: "Deadline",
        isSortable: false,
        width: "w-32",
      },
    ],
    [],
  );

  const tableRows = useMemo(() => {
    return tasks.map((task) => ({
      ...task,
      full_name: task.title,
    })) as unknown as import("@/components/dashboard/table/Table").Data[];
  }, [tasks]);

  const customCellRender = useCallback(
    (
      column: string,
      row: import("@/components/dashboard/table/Table").Data,
    ) => {
      const task = row as unknown as TManageTask;
      switch (column) {
        case "title":
          return (
            <div className="flex flex-col">
              <span
                className="font-semibold text-foreground text-sm truncate max-w-[150px]"
                title={task.title}
              >
                {task.title}
              </span>
              {task.hashtag && (
                <span
                  className="text-xs text-brand-blue mt-1 truncate max-w-[150px]"
                  title={task.hashtag}
                >
                  {task.hashtag}
                </span>
              )}
            </div>
          );
        case "assigned_to_name":
          return (
            <div className="flex flex-col">
              <span
                className="font-semibold text-foreground text-sm truncate max-w-[200px]"
                title={task.assigned_to_name ?? task.assigned_to}
              >
                {task.assigned_to_name ?? task.assigned_to}
              </span>
              {task.assigned_to_muid && (
                <span className="text-xs text-muted-foreground font-medium leading-none mt-1">
                  {task.assigned_to_muid}
                </span>
              )}
            </div>
          );
        case "team":
          return <TeamBadge team={task.team} />;
        case "complexity":
          return (
            <div
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 font-semibold ${getComplexityColor(task.complexity)}`}
            >
              {task.complexity}
            </div>
          );
        case "karma_awarded":
          return task.is_verified ? (
            <TaskKarmaChip task={task} />
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          );
        case "status":
          return <TaskStateBadge task={task} />;
        case "deadline":
          return (
            <span className="text-xs font-bold text-foreground">
              {task.deadline ? formatDateOnly(task.deadline.slice(0, 10)) : "—"}
            </span>
          );
        default:
          return null;
      }
    },
    [],
  );

  // ── Open edit dialog with pre-filled values ───────────────
  const openEdit = useCallback((task: TManageTask) => {
    setEditTask(task);
    setForm({
      title: task.title,
      description: task.description,
      category: task.category,
      acceptance_criteria: task.acceptance_criteria ?? "",
      complexity: {
        answers: task.complexity_answers ?? {},
        // Older tasks have no suggestion to differ from.
        override:
          task.suggested_complexity &&
          task.complexity !== task.suggested_complexity
            ? task.complexity
            : null,
        overrideReason: task.complexity_override_reason ?? "",
      },
      assigned_to: task.assigned_to,
      assigneeName: task.assigned_to_name ?? "",
      assigneeMuid: "",
      team: task.team?.name ?? "",
      teamCode: task.team?.code ?? "",
      hashtag: task.hashtag ?? "",
      deadline: task.deadline?.slice(0, 10) ?? "",
    });
  }, []);

  const customActionRender = useCallback(
    (row: import("@/components/dashboard/table/Table").Data) => {
      const task = row as unknown as TManageTask;
      return (
        <div className="flex items-center justify-center gap-1">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => {
              setReviewTarget(task);
              setReviewTaskId(task.id);
            }}
            className="hover:text-brand-blue size-8"
            title="Review Task"
          >
            <MessageSquareDot className="w-3.5 h-3.5" />
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={() => openEdit(task)}
            title="Edit Task"
          >
            <Edit className="w-3.5 h-3.5" />
          </Button>
          {!task.is_verified && (
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={() => setDeleteTarget(task)}
              className="hover:text-destructive"
              title="Delete Task"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      );
    },
    [openEdit],
  );

  // ── Create task ───────────────────────────────────────────
  const handleCreate = (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (
      !form.title ||
      !form.description ||
      !form.acceptance_criteria.trim() ||
      !form.category ||
      !form.assigned_to ||
      !form.deadline
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }
    // Create dialog holds only the slug; the team prefix is fixed in the UI.
    const hashtag = normalizeHashtag(
      getHashtagPrefix(form.teamCode) + form.hashtag.trim(),
    );
    const hashtagError = getHashtagError(hashtag, form.teamCode);
    if (hashtagError) {
      toast.error(hashtagError);
      return;
    }
    const complexityError = getComplexityError(questionnaire, form.complexity);
    if (complexityError) {
      toast.error(complexityError);
      return;
    }
    const { answers, override, overrideReason } = form.complexity;
    createMutation.mutate(
      {
        title: form.title,
        description: form.description,
        category: form.category,
        hashtag,
        acceptance_criteria: form.acceptance_criteria.trim(),
        complexity_answers: answers,
        complexity: override ?? undefined,
        complexity_override_reason: override
          ? overrideReason.trim()
          : undefined,
        assigned_to: form.assigned_to,
        deadline: form.deadline,
      },
      {
        onSuccess: () => {
          setCreateOpen(false);
          setForm({ ...blankForm });
          setAssigneeQuery("");
        },
      },
    );
  };

  // ── Update task ───────────────────────────────────────────
  const handleUpdate = (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!editTask) return;
    // Sent only when changed; the server checks it against the assignee's team.
    const hashtag = normalizeHashtag(form.hashtag);
    if (hashtag && hashtag !== editTask.hashtag) {
      const hashtagError = getHashtagError(hashtag, editTask.team?.code);
      if (hashtagError) {
        toast.error(hashtagError);
        return;
      }
    }
    // Only what changed is sent: resending an untouched complexity or deadline
    // makes the server check it again, which fails on older or submitted tasks.
    const complexityPayload = getComplexityChanges(editTask, form.complexity);
    if (complexityPayload) {
      const error = getComplexityError(questionnaire, form.complexity);
      if (error) {
        toast.error(error);
        return;
      }
    }
    const criteria = form.acceptance_criteria.trim();
    updateMutation.mutate(
      {
        hashtag: hashtag && hashtag !== editTask.hashtag ? hashtag : undefined,
        title: form.title || undefined,
        description: form.description || undefined,
        category: form.category || undefined,
        acceptance_criteria:
          criteria && criteria !== editTask.acceptance_criteria
            ? criteria
            : undefined,
        ...complexityPayload,
        deadline:
          form.deadline && form.deadline !== editTask.deadline?.slice(0, 10)
            ? form.deadline
            : undefined,
      },
      {
        onSuccess: () => {
          setEditTask(null);
          setForm({ ...blankForm });
        },
      },
    );
  };

  // ── Delete task ───────────────────────────────────────────
  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  const closeReview = () => {
    setReviewTarget(null);
    setReviewTaskId(null);
  };

  return (
    <div className="space-y-4 w-full">
      {/* Header */}
      <PageHeader
        title="Intern Tasks"
        description="Create, assign and review tasks for your interns."
        action={
          <Button
            onClick={() => {
              setForm({ ...blankForm });
              setAssigneeQuery("");
              setCreateOpen(true);
            }}
          >
            <Plus className="w-4 h-4" />
            Assign task
          </Button>
        }
      />

      {/* Search bar */}
      <TableTop
        onSearchText={(text) => {
          setSearchText(text);
          setPage(1);
        }}
        searchPlaceholder="Search title, status, category or intern"
        filters={
          <>
            <TeamFilterSelect
              value={teamFilter}
              onChange={(value) => {
                setTeamFilter(value);
                setPage(1);
              }}
              className="rounded-full sm:w-[160px]"
            />
            <div className="flex items-center gap-2">
              <Checkbox
                id="tasks-include-former"
                checked={includeFormer}
                onCheckedChange={(c) => {
                  setIncludeFormer(c === true);
                  setPage(1);
                }}
              />
              <Label
                htmlFor="tasks-include-former"
                className="text-xs font-medium text-muted-foreground"
              >
                Include former
              </Label>
            </div>
          </>
        }
      />

      {/* Task table */}
      <Table
        rows={tableRows}
        isLoading={isLoading}
        error={tasksError}
        onRetry={() => refetchTasks()}
        emptyMessage={
          searchText || teamFilter !== "ALL"
            ? "No tasks match these filters."
            : "No tasks yet. Assign one to an intern to get started."
        }
        page={page}
        perPage={perPage}
        columnOrder={columnOrder}
        id={["id"]}
        customCellRender={customCellRender}
        customActionRender={customActionRender}
      >
        <THead
          columnOrder={columnOrder}
          onIconClick={handleSort}
          action
          sort={sortBy && `${sortOrder === "desc" ? "-" : ""}${sortBy}`}
        />
        <Pagination
          currentPage={page}
          totalPages={tasksData?.pagination?.totalPages ?? 1}
          perPage={perPage}
          totalCount={tasksData?.pagination?.count}
          onPageChange={setPage}
        />
      </Table>

      {/* Dialogs */}
      <AssignTaskDialog
        open={createOpen}
        form={form}
        assigneeQuery={assigneeQuery}
        isAssigneeFocused={isAssigneeFocused}
        isInternsLoading={isInternsLoading}
        filteredAssignees={filteredAssignees}
        categorySuggestions={categorySuggestions}
        isPending={createMutation.isPending}
        onOpenChange={setCreateOpen}
        onFormChange={setForm}
        onAssigneeQueryChange={setAssigneeQuery}
        onAssigneeFocusChange={setIsAssigneeFocused}
        onAssigneeSelect={(user) => {
          setForm({
            ...form,
            assigned_to: user.id,
            assigneeName: user.full_name,
            assigneeMuid: user.muid,
            team: user.team || "",
            teamCode: user.teamCode || "",
          });
          setAssigneeQuery("");
          setIsAssigneeFocused(false);
        }}
        onClearAssignee={() => {
          setForm({
            ...form,
            assigned_to: "",
            assigneeName: "",
            assigneeMuid: "",
            team: "",
            teamCode: "",
          });
        }}
        onSubmit={handleCreate}
      />

      <EditTaskDialog
        editTask={editTask}
        form={form}
        categorySuggestions={categorySuggestions}
        isPending={updateMutation.isPending}
        onClose={() => setEditTask(null)}
        onFormChange={setForm}
        onSubmit={handleUpdate}
      />

      <ReviewTaskDialog
        task={reviewTarget && (taskDetail ?? reviewTarget)}
        isLoading={isFetchingDetail && taskDetail?.id !== reviewTaskId}
        onClose={closeReview}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        variant="destructive"
        title={`Delete ${deleteTarget?.title ?? "this task"}?`}
        description={`It's removed from ${deleteTarget?.assigned_to_name ?? "the intern"}'s tasks for good. This can't be undone.`}
        confirmLabel="Delete task"
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
