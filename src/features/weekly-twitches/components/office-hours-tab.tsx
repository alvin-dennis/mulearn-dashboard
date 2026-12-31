"use client";

import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import Table, { type Data } from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useOfficeHoursList, useOfficeHoursMutations } from "../hooks";
import { formatContentDate } from "../lib/format-date";
import { formatTime } from "../lib/format-time";
import type { OfficeHoursItem } from "../schemas";
import { OfficeHoursDetailDialog } from "./office-hours-detail-dialog";
import { OfficeHoursForm } from "./office-hours-form";

const STATUS_COLORS: Record<string, string> = {
  upcoming: "app-status-applied",
  ongoing: "app-status-accepted",
  completed: "ig-status-cancelled",
};

const COLUMNS = [
  { column: "title", Label: "Title", isSortable: false, width: "w-52" },
  { column: "performer", Label: "Performer", isSortable: false, width: "w-36" },
  { column: "date", Label: "Date", isSortable: true, width: "w-28" },
  { column: "time", Label: "Time", isSortable: true, width: "w-20" },
  { column: "status", Label: "Status", isSortable: false, width: "w-28" },
  {
    column: "interest_groups",
    Label: "Interest Groups",
    isSortable: false,
    width: "w-44",
  },
];

export function OfficeHoursTab() {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [viewTarget, setViewTarget] = useState<OfficeHoursItem | null>(null);
  const [editTarget, setEditTarget] = useState<OfficeHoursItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<OfficeHoursItem | null>(
    null,
  );

  const { data, isLoading, error, refetch } = useOfficeHoursList({
    pageIndex: page,
    perPage,
    search,
    status: status || undefined,
    sortBy: sort || undefined,
  });

  const { remove } = useOfficeHoursMutations();

  const rows = data?.data ?? [];
  const totalPages = data?.pagination.totalPages ?? 0;
  const totalCount = data?.pagination.count;

  const tableRows: Data[] = rows.map((r) => ({
    ...r,
    date: formatContentDate(r.date),
    time: formatTime(r.time),
    interest_groups: (r.interest_groups ?? []).join(", "),
  }));

  const handleSearch = (val: string) => {
    setPage(1);
    setSearch(val);
  };

  const handlePerPage = (val: number) => {
    setPage(1);
    setPerPage(val);
  };

  const handleStatusChange = (val: string) => {
    setPage(1);
    setStatus(val === "all" ? "" : val);
  };

  const handleSortChange = (column: string) => {
    setPage(1);
    setSort((prev) => (prev === column ? `-${column}` : column));
  };

  const openCreate = () => {
    setEditTarget(null);
    setFormOpen(true);
  };

  const openEdit = (id: string | number | boolean) => {
    const item = rows.find((r) => r.id === String(id));
    if (item) {
      setEditTarget(item);
      setFormOpen(true);
    }
  };

  const openView = (id: string | number | boolean) => {
    const item = rows.find((r) => r.id === String(id));
    if (item) setViewTarget(item);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await remove.mutateAsync(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-4">
      <TableTop
        onSearchText={handleSearch}
        searchPlaceholder="Search sessions..."
        filters={
          <Select value={status || "all"} onValueChange={handleStatusChange}>
            <SelectTrigger
              aria-label="Status"
              className="rounded-full sm:w-[140px]"
            >
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="ongoing">Ongoing</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        }
        action={
          <Button onClick={openCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Session
          </Button>
        }
      />

      <Table
        rows={tableRows}
        isLoading={isLoading}
        error={error}
        onRetry={() => refetch()}
        emptyMessage={
          search || status
            ? "No sessions match your search or filters."
            : "No Office Hours sessions yet."
        }
        page={page}
        perPage={perPage}
        columnOrder={COLUMNS}
        id={["id"]}
        customCellRender={(column, row) => {
          if (column === "time") {
            const t = String(row.time ?? "");
            return t ? (
              <span>{t}</span>
            ) : (
              <span className="text-muted-foreground">—</span>
            );
          }
          if (column === "status") {
            const s = String(row.status ?? "");
            return (
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_COLORS[s] ?? ""}`}
              >
                {s}
              </span>
            );
          }
          if (column === "interest_groups") {
            const val = String(row.interest_groups ?? "");
            if (!val) return <span className="text-muted-foreground">—</span>;
            return (
              <div className="flex flex-wrap gap-1">
                {val.split(", ").map((ig) => (
                  <Badge key={ig} variant="secondary" className="text-xs">
                    {ig}
                  </Badge>
                ))}
              </div>
            );
          }
          return null;
        }}
        customActionRender={(row) => (
          <div className="flex items-center justify-center gap-1">
            <Button
              size="icon"
              variant="ghost"
              className="text-muted-foreground hover:bg-muted hover:text-foreground"
              onClick={() => openView(row.id ?? "")}
              aria-label="View"
            >
              <Eye className="size-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="text-muted-foreground hover:bg-muted hover:text-foreground"
              onClick={() => openEdit(row.id ?? "")}
              aria-label="Edit"
            >
              <Pencil className="size-4" />
            </Button>
            <Button
              size="icon"
              variant="plain-destructive"
              onClick={() => {
                const item = rows.find((r) => r.id === String(row.id));
                if (item) setDeleteTarget(item);
              }}
              aria-label="Delete"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        )}
      >
        <THead
          columnOrder={COLUMNS}
          onIconClick={handleSortChange}
          action={true}
          sort={sort}
        />
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          perPage={perPage}
          totalCount={totalCount}
          currentPageCount={rows.length}
          onPageChange={setPage}
          onPerPageChange={handlePerPage}
          perPageOptions={[10, 25, 50]}
        />
      </Table>

      <OfficeHoursForm
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        initialData={editTarget}
      />

      <OfficeHoursDetailDialog
        item={viewTarget}
        onClose={() => setViewTarget(null)}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        variant="destructive"
        title={`Delete ${deleteTarget?.title ?? "this session"}?`}
        description="This session disappears from every list. You can't undo this here."
        onConfirm={handleDelete}
        isPending={remove.isPending}
      />
    </div>
  );
}
