"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import Table, { type Data } from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageHeader } from "@/components/ui/page-header";
import { formatShortDate } from "@/lib/datetime";
import { useDeleteIGRequest, useIGRequestsList } from "../hooks";
import type { IGStatus } from "../schemas";
import { IGRequestFormDialog } from "./ig-request-form-dialog";
import { IGRequestStatusBadge } from "./ig-request-status-badge";

const columnOrder = [
  { column: "name", Label: "Name", isSortable: true },
  { column: "code", Label: "Code", isSortable: false },
  { column: "category", Label: "Category", isSortable: false },
  { column: "status", Label: "Status", isSortable: true },
  { column: "created_at", Label: "Created", isSortable: true },
  { column: "created_by", Label: "Requested By", isSortable: false },
];

const STATUS_TABS = [
  { label: "All", value: "" },
  { label: "Requested", value: "requested" },
  { label: "Active", value: "active" },
  { label: "Rejected", value: "rejected" },
  { label: "Cancelled", value: "cancelled" },
];

export function IGRequestsPage() {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("");

  const { data, isLoading, error, refetch } = useIGRequestsList({
    page,
    perPage,
    search,
    status,
    sortBy,
  });

  const { mutate: cancelRequest, isPending: isCancelling } =
    useDeleteIGRequest();
  const [cancelTarget, setCancelTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const rows = (data?.response?.data as unknown as Data[]) || [];
  const hasAction = rows.some((row) => row.status === "requested");

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortBy(`-${column}`);
    } else if (sortBy === `-${column}`) {
      setSortBy("");
    } else {
      setSortBy(column);
    }
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Interest group requests"
        description="Suggest new interest groups for your organization and follow their progress."
        action={
          <div className="shrink-0">
            <IGRequestFormDialog />
          </div>
        }
      />

      <div className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {STATUS_TABS.map((tab) => (
          <Button
            key={tab.label}
            variant={status === tab.value ? "default" : "outline"}
            aria-pressed={status === tab.value}
            onClick={() => {
              setStatus(tab.value);
              setPage(1);
            }}
            size="sm"
            className="shrink-0"
          >
            {tab.label}
          </Button>
        ))}
      </div>

      <TableTop
        onSearchText={(value) => {
          setSearch(value);
          setPage(1);
        }}
        searchPlaceholder="Search requests"
      />

      <div className="rounded-md bg-background">
        <Table
          isLoading={isLoading}
          error={error}
          onRetry={() => refetch()}
          emptyMessage={
            search || status
              ? "No requests match your filters."
              : "No interest group requests yet."
          }
          rows={rows}
          page={page}
          perPage={perPage}
          columnOrder={columnOrder}
          customCellRender={(column, row) => {
            if (column === "status") {
              return <IGRequestStatusBadge status={row.status as IGStatus} />;
            }
            if (column === "created_at") {
              return (
                <span className="text-muted-foreground whitespace-nowrap">
                  {formatShortDate(row.created_at as string | null)}
                </span>
              );
            }
            if (column === "category") {
              return <span className="capitalize">{String(row.category)}</span>;
            }
            if (column === "created_by") {
              return (
                <span>{row.created_by ? String(row.created_by) : "-"}</span>
              );
            }
            return null;
          }}
          id={hasAction ? ["id"] : undefined}
          customActionRender={(row) => {
            if (row.status === "requested") {
              return (
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:bg-muted hover:text-foreground"
                  onClick={() =>
                    setCancelTarget({
                      id: String(row.id),
                      name: String(row.name ?? ""),
                    })
                  }
                  title="Cancel request"
                  aria-label={`Cancel request: ${String(row.name ?? "")}`}
                >
                  <Trash2 className="size-4" />
                </Button>
              );
            }
            return <div className="w-8" />;
          }}
        >
          <THead
            columnOrder={columnOrder}
            onIconClick={handleSort}
            action={hasAction}
            sort={sortBy}
          />
          {data?.response?.pagination ? (
            <Pagination
              totalPages={data.response.pagination.totalPages}
              totalCount={data.response.pagination.count}
              currentPage={page}
              perPage={perPage}
              onPageChange={setPage}
              onPerPageChange={(value) => {
                setPerPage(value);
                setPage(1);
              }}
              perPageOptions={[10, 20, 50, 100]}
            />
          ) : (
            <div />
          )}
        </Table>
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
        variant="destructive"
        title={`Cancel the request for ${cancelTarget?.name || "this group"}?`}
        description="It won't be reviewed any more. This can't be undone, but you can send a new request."
        confirmLabel="Cancel request"
        cancelLabel="Keep request"
        isPending={isCancelling}
        onConfirm={() => {
          if (!cancelTarget) return;
          cancelRequest(cancelTarget.id, {
            onSuccess: () => setCancelTarget(null),
          });
        }}
      />
    </div>
  );
}
