"use client";

import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import Table, { type Data } from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDebounce } from "@/hooks/use-debounce";
import {
  useActiveTasks,
  useDeleteTask,
  useDownloadTasksCsv,
  useInactiveTasks,
} from "../hooks";
import type { Task } from "../schemas/tasks.schema";
import { TaskFormDialog } from "./task-form-dialog";

/** "15 Nov 2026, 02:30 pm": a deadline needs its time, not just the day. */
function formatBonusTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TasksView() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"active" | "inactive">("active");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [searchInput, setSearchInput] = useState("");
  const [sort, setSort] = useState("");

  const debouncedSearch = useDebounce(searchInput, 500);

  const listParams = {
    pageIndex: currentPage,
    perPage,
    search: debouncedSearch,
    sortBy: sort,
  };

  const activeQuery = useActiveTasks(listParams, {
    enabled: activeTab === "active",
  });
  const inactiveQuery = useInactiveTasks(listParams, {
    enabled: activeTab === "inactive",
  });

  const { data, isLoading, error, refetch } =
    activeTab === "active" ? activeQuery : inactiveQuery;

  const deleteMutation = useDeleteTask();
  const { downloadCsv, isDownloading: isCsvDownloading } =
    useDownloadTasksCsv();

  // Modal / Confirm Dialog state
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);

  const columns = [
    { column: "title", Label: "Title", isSortable: true, width: "w-[12%]" },
    { column: "hashtag", Label: "Hashtag", isSortable: true, width: "w-[8%]" },
    { column: "org", Label: "Organization", isSortable: true, width: "w-[8%]" },
    { column: "active", Label: "Status", isSortable: false, width: "w-[6%]" },
    { column: "karma", Label: "Karma", isSortable: true, width: "w-[5%]" },
    {
      column: "usage_count",
      Label: "Usage Count",
      isSortable: true,
      width: "w-[6%]",
    },
    {
      column: "variable_karma",
      Label: "Variable Karma",
      isSortable: true,
      width: "w-[7%]",
    },
    {
      column: "ig",
      Label: "Interest Group",
      isSortable: true,
      width: "w-[8%]",
    },
    { column: "level", Label: "Level", isSortable: true, width: "w-[6%]" },
    { column: "channel", Label: "Channel", isSortable: true, width: "w-[8%]" },
    { column: "event", Label: "Event", isSortable: true, width: "w-[8%]" },
    {
      column: "bonus_time",
      Label: "Bonus time",
      isSortable: true,
      width: "w-[7%]",
    },
    {
      column: "bonus_karma",
      Label: "Bonus karma",
      isSortable: true,
      width: "w-[6%]",
    },
    {
      column: "updated_by",
      Label: "Updated By",
      isSortable: true,
      width: "w-[7%]",
    },
    {
      column: "updated_at",
      Label: "Updated On",
      isSortable: true,
      width: "w-[7%]",
    },
    {
      column: "created_by",
      Label: "Created By",
      isSortable: true,
      width: "w-[7%]",
    },
    {
      column: "created_at",
      Label: "Created On",
      isSortable: true,
      width: "w-[7%]",
    },
  ];

  const rows = useMemo(() => {
    if (!data?.data) return [];
    return data.data.map((item: Task) => ({
      id: String(item.id),
      title: item.title,
      hashtag: item.hashtag,
      org: item.org || "—",
      active: item.active,
      karma: item.karma,
      usage_count: item.usage_count,
      variable_karma: item.variable_karma,
      ig: item.ig || "—",
      level: item.level || "—",
      channel: item.channel || "—",
      event: item.event || "—",
      bonus_time: item.bonus_time || "—",
      bonus_karma: item.bonus_karma,
      updated_by: item.updated_by || "—",
      updated_at: item.updated_at || "—",
      created_by: item.created_by || "—",
      created_at: item.created_at || "—",
    }));
  }, [data]);

  const totalPages = data?.pagination?.totalPages ?? 0;
  const totalCount = data?.pagination?.count ?? 0;

  const handleSortChange = (column: string) => {
    setCurrentPage(1);
    setSort((prev) => (prev === column ? `-${column}` : column));
  };

  const handleDeleteConfirm = () => {
    if (!deleteId) return;
    deleteMutation.mutate(deleteId, {
      onSuccess: () => {
        toast.success("Task deleted successfully");
        setDeleteId(null);
      },
    });
  };

  const handleCsvDownload = async () => {
    await downloadCsv();
  };

  const renderActions = (row: Data) => {
    return (
      <div className="flex items-center justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setEditId(String(row.id ?? ""));
          }}
          aria-label={`Edit ${row.title}`}
          className="h-8 w-8 p-0"
        >
          <Pencil className="size-4 text-muted-foreground" />
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => {
            setDeleteId(String(row.id ?? ""));
          }}
          aria-label={`Delete ${row.title}`}
          className="h-8 w-8 p-0"
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    );
  };

  return (
    <Card className="border-0 bg-transparent shadow-none rounded-none">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between px-0">
        <div>
          <CardTitle asChild className="text-2xl font-bold text-foreground">
            <h1>Tasks</h1>
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Create, edit and remove the tasks learners earn karma from.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            onClick={() => {
              router.push("/dashboard/management/tasks/bulk-import");
            }}
            className="w-full sm:w-auto"
          >
            <Upload className="mr-2 size-4" />
            Bulk Import
          </Button>
          <Button
            onClick={() => {
              router.push("/dashboard/management/tasks/create");
            }}
            className="w-full sm:w-auto"
          >
            <Plus className="mr-2 size-4" />
            Create Task
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-6 px-0">
        <Tabs
          value={activeTab}
          onValueChange={(val) => {
            setCurrentPage(1);
            setActiveTab(val as "active" | "inactive");
          }}
          className="w-full"
        >
          <TabsList className="border border-border/60">
            <TabsTrigger value="active">Active Tasks</TabsTrigger>
            <TabsTrigger value="inactive">Inactive Tasks</TabsTrigger>
          </TabsList>

          <TabsContent
            value={activeTab}
            className="mt-4 space-y-6 w-full max-w-full"
          >
            <TableTop
              onSearchText={(val) => {
                setCurrentPage(1);
                setSearchInput(val);
              }}
              onCsvDownload={handleCsvDownload}
              isCsvDownloading={isCsvDownloading}
              searchPlaceholder="Search tasks..."
            />

            <Table
              rows={rows}
              isLoading={isLoading}
              error={error}
              onRetry={() => refetch()}
              emptyMessage={
                debouncedSearch
                  ? "No tasks match your search. Try a different word or clear the search."
                  : activeTab === "active"
                    ? "No active tasks yet. Create one with the button above."
                    : "No inactive tasks."
              }
              customCellRender={(column, row) => {
                if (column === "bonus_time" && row.bonus_time !== "—") {
                  return <span>{formatBonusTime(String(row.bonus_time))}</span>;
                }
                if (column !== "active") return null;

                return row.active === true ? (
                  <span className="text-success font-semibold">Active</span>
                ) : (
                  <span className="text-muted-foreground">Inactive</span>
                );
              }}
              page={currentPage}
              perPage={perPage}
              columnOrder={columns}
              id={["id"]}
              customActionRender={renderActions}
            >
              <THead
                columnOrder={columns}
                onIconClick={handleSortChange}
                action={true}
                sort={sort}
              />

              {!isLoading && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                  onPerPageChange={(val) => {
                    setCurrentPage(1);
                    setPerPage(val);
                  }}
                  perPage={perPage}
                  totalCount={totalCount}
                />
              )}

              <Blank />
            </Table>
          </TabsContent>
        </Tabs>
      </CardContent>

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title={`Delete ${rows.find((row) => row.id === deleteId)?.title ?? "this task"}?`}
        description="Learners can no longer submit it for karma. This can't be undone."
        onConfirm={handleDeleteConfirm}
        isPending={deleteMutation.isPending}
        variant="destructive"
        confirmLabel="Delete"
      />

      {/* Edit Form Modal */}
      <TaskFormDialog
        isOpen={editId !== null}
        onClose={() => setEditId(null)}
        taskId={editId}
      />
    </Card>
  );
}
