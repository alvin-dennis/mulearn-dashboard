"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import { RowActionButton } from "@/components/dashboard/table/row-action-button";
import Table from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FilterSelect } from "@/components/ui/filter-select";
import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatPanel } from "@/components/ui/stat-panel";
import { StateDisplay } from "@/components/ui/state-display";
import {
  formatDateOnly,
  getActivityStatusBadge,
  LeaveFormDialog,
  type TLeaveRequest,
  useCancelLeave,
  useLeaveBalance,
  useLeaveRequests,
} from "@/features/intern";

const TYPES = [
  { value: "CASUAL", label: "Casual" },
  { value: "SICK", label: "Sick" },
  { value: "EMERGENCY", label: "Emergency" },
] as const;

const STATUSES = [
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
];

const COLUMNS = [
  { column: "type", Label: "Type", isSortable: false },
  { column: "dates", Label: "Dates", isSortable: false },
  { column: "duration", Label: "Duration", isSortable: false },
  { column: "reason", Label: "Reason", isSortable: false },
  { column: "status", Label: "Status", isSortable: false },
];

const formatDays = (days: number) => `${days} ${days === 1 ? "day" : "days"}`;

const formatType = (type: string) =>
  TYPES.find(({ value }) => value === type)?.label ?? type;

const formatRange = ({ start_date, end_date }: TLeaveRequest) =>
  start_date === end_date
    ? formatDateOnly(start_date)
    : `${formatDateOnly(start_date)} – ${formatDateOnly(end_date)}`;

function renderCell(column: string, leave: TLeaveRequest) {
  switch (column) {
    case "type":
      return (
        <span className="font-medium text-foreground">
          {formatType(leave.leave_type)}
        </span>
      );
    case "dates":
      return <span>{formatRange(leave)}</span>;
    case "duration":
      return (
        <span className="whitespace-nowrap">
          {leave.duration_days ? formatDays(leave.duration_days) : "—"}
        </span>
      );
    case "reason":
      return (
        <div className="max-w-md space-y-0.5 wrap-anywhere">
          <p className="text-foreground">{leave.reason}</p>
          {leave.review_note && (
            <p className="text-xs text-muted-foreground">
              <strong className="text-foreground">
                {leave.reviewed_by?.full_name ?? "Reviewer"}:
              </strong>{" "}
              {leave.review_note}
            </p>
          )}
        </div>
      );
    default:
      return leave.status === "CANCELLED" ? (
        <Badge variant="secondary">Cancelled</Badge>
      ) : (
        getActivityStatusBadge(leave.status)
      );
  }
}

export function LeaveManagementPageClient() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [leaveToCancel, setLeaveToCancel] = useState<TLeaveRequest | null>(
    null,
  );
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // The server has no type or status filter, so every request is loaded once
  // and filtered here.
  const historyQuery = useLeaveRequests({ page: 1, perPage: 366 });
  const cancelMutation = useCancelLeave();

  const leaves = historyQuery.data?.data ?? [];
  const matching = leaves.filter(
    (leave) =>
      (!type || leave.leave_type === type) &&
      (!status || leave.status === status),
  );
  const totalPages = Math.max(Math.ceil(matching.length / perPage), 1);
  const currentPage = Math.min(page, totalPages);
  const visible = matching.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage,
  );

  const applyButton = (
    <Button type="button" onClick={() => setIsFormOpen(true)}>
      Apply for leave
    </Button>
  );

  const renderHistory = () => {
    if (historyQuery.error && !historyQuery.data) {
      return (
        <QueryErrorState
          title="We couldn't load your leave history"
          error={historyQuery.error}
          onRetry={() => historyQuery.refetch()}
        />
      );
    }
    if (!historyQuery.isLoading && leaves.length === 0) {
      return (
        <StateDisplay
          variant="no-events"
          title="No leave history found"
          description="Your requests and decisions appear here."
          action={applyButton}
        />
      );
    }
    return (
      <>
        <div className="flex flex-wrap gap-2">
          <FilterSelect
            label="Type"
            value={type}
            onChange={(value) => {
              setType(value);
              setPage(1);
            }}
            options={TYPES.map((option) => ({ ...option }))}
            allLabel="Type: All"
            className="w-auto rounded-full sm:w-auto"
          />
          <FilterSelect
            label="Status"
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            options={STATUSES}
            allLabel="Status: All"
            className="w-auto rounded-full sm:w-auto"
          />
        </div>
        {!historyQuery.isLoading && matching.length === 0 ? (
          <StateDisplay
            variant="no-results"
            action={
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setType("");
                  setStatus("");
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <Table
            rows={visible.map(({ id }) => ({ id }))}
            isLoading={historyQuery.isLoading}
            page={currentPage}
            perPage={perPage}
            columnOrder={COLUMNS}
            id={["id"]}
            slNoCellClassName="hidden"
            customCellRender={(column, row) => {
              const leave = visible.find(({ id }) => id === row.id);
              return leave ? renderCell(column, leave) : null;
            }}
            customActionRender={(row) => {
              const leave = visible.find(({ id }) => id === row.id);
              return leave?.status === "PENDING" ? (
                <RowActionButton
                  icon={X}
                  label="Cancel request"
                  tone="destructive"
                  onClick={() => setLeaveToCancel(leave)}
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
              currentPage={currentPage}
              totalPages={totalPages}
              perPage={perPage}
              totalCount={matching.length}
              onPageChange={setPage}
              onPerPageChange={(size) => {
                setPerPage(size);
                setPage(1);
              }}
            />
            <Blank />
          </Table>
        )}
      </>
    );
  };

  return (
    <div className="space-y-5">
      <BackLink href="/dashboard/intern" className="mb-2">
        Intern Overview
      </BackLink>
      <PageHeader
        title={
          <>
            Leave <span className="text-brand-blue">Desk</span>
          </>
        }
        description="Apply for leave and view your history"
        action={applyButton}
      />

      <LeaveUsed />

      <section aria-label="Leave History" className="space-y-3">
        <h2 className="font-display text-xl font-bold text-foreground">
          Leave History
        </h2>
        {renderHistory()}
      </section>

      <LeaveFormDialog open={isFormOpen} onOpenChange={setIsFormOpen} />
      <ConfirmDialog
        open={leaveToCancel !== null}
        onOpenChange={(open) => {
          if (!open) setLeaveToCancel(null);
        }}
        title="Cancel this leave request?"
        description={
          leaveToCancel
            ? `${formatType(leaveToCancel.leave_type)} leave, ${formatRange(leaveToCancel)}. Your Lead won't review it any more.`
            : ""
        }
        confirmLabel="Cancel request"
        cancelLabel="Keep it"
        variant="destructive"
        isPending={cancelMutation.isPending}
        onConfirm={() => {
          if (!leaveToCancel) return;
          cancelMutation.mutate(leaveToCancel.id, {
            onSettled: () => setLeaveToCancel(null),
          });
        }}
      />
    </div>
  );
}

/** Approved days taken so far. The server sends no allowance. */
function LeaveUsed() {
  const { data, isLoading, error, refetch } = useLeaveBalance();

  if (isLoading) {
    return (
      <div className="@container rounded-3xl bg-brand-blue/10 p-2 sm:p-3">
        <div className="grid grid-cols-2 gap-2 sm:gap-3 @xl:grid-cols-3">
          {TYPES.map(({ value }) => (
            <div
              key={value}
              className="space-y-2 rounded-2xl bg-card p-3 last:col-span-2 sm:p-4 @xl:last:col-span-1"
            >
              <Skeleton className="h-8 w-28 max-w-full" />
              <Skeleton className="h-4 w-24 max-w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (!data) {
    return (
      <QueryErrorState
        title="We couldn't load the days you've used"
        error={error}
        onRetry={() => refetch()}
      />
    );
  }
  return (
    <StatPanel
      label="Leave days used"
      stats={TYPES.map(({ value, label }) => ({
        label: `${label} Leave`,
        value: `${formatDays(data[value]?.used ?? 0)} used`,
      }))}
    />
  );
}
