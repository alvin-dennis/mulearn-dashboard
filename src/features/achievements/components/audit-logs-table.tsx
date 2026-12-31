"use client";

import { format } from "date-fns";
import {
  Award,
  CheckCircle,
  ClipboardList,
  type LucideIcon,
  Users,
  XCircle,
} from "lucide-react";
import * as React from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import Table, { type Data } from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import type { UserResult } from "@/hooks/use-search";
import { formatShortDate } from "@/lib/datetime";
import { useAuditLogs, useIssuedLogs } from "../hooks/use-achievement-logs";
import type { AuditLog, IssuedLog } from "../schemas";
import { UserPicker } from "./user-picker";

const ISSUED_COLUMNS = [
  { column: "action", Label: "Action", isSortable: false },
  { column: "achievement_name", Label: "Achievement", isSortable: true },
  { column: "created_at", Label: "Timestamp", isSortable: true },
  { column: "details", Label: "Details", isSortable: false },
];

const AUDIT_COLUMNS = ISSUED_COLUMNS.map((column) => ({
  ...column,
  isSortable: false,
}));

const ACTION_STYLES: Record<string, string> = {
  issued: "bg-success/10 text-success border-success/20",
  vc_issued: "bg-brand-blue/10 text-brand-blue border-brand-blue/20",
  vc_failed: "bg-warning/10 text-warning border-warning/20",
};
const REVOKED_STYLE =
  "bg-destructive/10 text-destructive border-destructive/20";

function newestFirst<T extends { created_at?: string }>(logs: T[]): T[] {
  return [...logs].sort(
    (a, b) =>
      new Date(b.created_at || 0).getTime() -
      new Date(a.created_at || 0).getTime(),
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  iconClassName,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  iconClassName: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">
            {value}
          </p>
        </div>
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconClassName}`}
        >
          <Icon className="size-6" />
        </div>
      </div>
    </div>
  );
}

function Timestamp({ value }: { value: string | null | undefined }) {
  const date = value ? new Date(value) : null;
  return (
    <span className="text-sm text-muted-foreground">
      {date && !Number.isNaN(date.getTime())
        ? `${formatShortDate(value)}, ${format(date, "HH:mm:ss")}`
        : "—"}
    </span>
  );
}

function AuditDetails({ log }: { log: AuditLog }) {
  const meta = log.metadata ?? {};
  const keys = Object.keys(meta);
  if (keys.length === 0) {
    return <span className="text-muted-foreground text-xs">—</span>;
  }
  return (
    <div className="max-w-xs truncate text-xs text-muted-foreground">
      {keys.slice(0, 3).map((key) => (
        <span key={key} className="mr-2">
          <span className="font-medium">{key}:</span>{" "}
          {String(meta[key]).slice(0, 30)}
        </span>
      ))}
      {keys.length > 3 && <span>+{keys.length - 3} more</span>}
    </div>
  );
}

function IssuedDetails({ log }: { log: IssuedLog }) {
  return (
    <div className="max-w-xs truncate text-xs text-muted-foreground flex flex-col gap-0.5">
      <span>
        <span className="font-medium">Issued to:</span> {log.user_name || "—"} (
        {log.muid || "—"})
      </span>
      <span>
        <span className="font-medium">Issued by:</span> {log.issued_by || "—"}
      </span>
    </div>
  );
}

export function AuditLogsTable() {
  const [selectedUser, setSelectedUser] = React.useState<UserResult | null>(
    null,
  );
  const activeMuid = selectedUser?.muid ?? "";
  const isUserSelected = Boolean(activeMuid);

  // Pagination and search states for global issued logs
  const [page, setPage] = React.useState(1);
  const [perPage, setPerPage] = React.useState(10);
  const [globalSearch, setGlobalSearch] = React.useState("");
  const [sortBy, setSortBy] = React.useState<string | undefined>(undefined);
  const [sortOrder, setSortOrder] = React.useState<"asc" | "desc">("desc");

  const handleUserChange = (user: UserResult | null) => {
    setSelectedUser(user);
    setGlobalSearch("");
    setPage(1);
  };

  const handleSort = (column: string) => {
    setSortBy(column);
    setSortOrder(sortBy === column && sortOrder === "asc" ? "desc" : "asc");
    setPage(1);
  };

  // Audit logs for selected user (flat array)
  const auditQuery = useAuditLogs(activeMuid);
  const auditLogs = auditQuery.data ?? [];

  // Global issued logs when no user selected (paginated + server-sorted)
  const issuedQuery = useIssuedLogs(
    page,
    perPage,
    "", // Pass empty string to avoid server-side search crash
    sortBy,
    sortOrder,
  );
  const globalLogs = issuedQuery.data?.data ?? [];
  const pagination = issuedQuery.data?.pagination;

  const activeQuery = isUserSelected ? auditQuery : issuedQuery;
  const hasStats = Boolean(activeQuery.data);

  const queryLower = globalSearch.trim().toLowerCase();
  const matchingLogs = globalLogs.filter((log) =>
    [log.achievement_name, log.user_name, log.muid, log.issued_by].some(
      (value) => (value ?? "").toLowerCase().includes(queryLower),
    ),
  );
  // Once a column is picked, the server's order is the one to show.
  const logs: (AuditLog | IssuedLog)[] = isUserSelected
    ? newestFirst(auditLogs)
    : sortBy
      ? matchingLogs
      : newestFirst(matchingLogs);

  const countActions = (actions: string[]) =>
    auditLogs.filter((log) => actions.includes(log.action?.toLowerCase() ?? ""))
      .length;
  const countUnique = (values: (string | null | undefined)[]) =>
    new Set(values.filter(Boolean)).size;

  const emptyMessage = isUserSelected
    ? "Nothing has been issued to or revoked from this person."
    : queryLower
      ? "No logs on this page match your search."
      : "No achievements have been issued yet.";

  const columnOrder = isUserSelected ? AUDIT_COLUMNS : ISSUED_COLUMNS;

  const customCellRender = (column: string, row: Data) => {
    if (column === "action") {
      const action = isUserSelected
        ? (row as unknown as AuditLog).action
        : "Issued";
      return (
        <Badge
          variant="outline"
          className={
            ACTION_STYLES[action?.toLowerCase() ?? ""] ?? REVOKED_STYLE
          }
        >
          {action}
        </Badge>
      );
    }
    if (column === "achievement_name") {
      return (
        <span className="text-xs">
          {row.achievement_name ||
            (isUserSelected && row.achievement_id) ||
            "Unknown"}
        </span>
      );
    }
    if (column === "created_at") {
      return <Timestamp value={row.created_at as string | undefined} />;
    }
    if (column === "details") {
      return isUserSelected ? (
        <AuditDetails log={row as unknown as AuditLog} />
      ) : (
        <IssuedDetails log={row as unknown as IssuedLog} />
      );
    }
    return null;
  };

  return (
    <div className="space-y-6" data-testid="audit-logs-table">
      <PageHeader
        title="Audit logs"
        description={
          selectedUser
            ? `Everything issued to or revoked from ${selectedUser.full_name}.`
            : "Achievements issued across the platform."
        }
      />

      <div className="max-w-md">
        <UserPicker
          label="See one person's history"
          user={selectedUser}
          onUserChange={handleUserChange}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={isUserSelected ? "Total actions" : "Total issued logs"}
          value={
            hasStats
              ? isUserSelected
                ? auditLogs.length
                : (pagination?.total ?? 0)
              : "—"
          }
          icon={ClipboardList}
          iconClassName="bg-brand-blue/10 text-brand-blue"
        />
        <StatCard
          label={isUserSelected ? "Issued" : "People on this page"}
          value={
            hasStats
              ? isUserSelected
                ? countActions(["issued", "vc_issued"])
                : countUnique(globalLogs.map((log) => log.muid))
              : "—"
          }
          icon={isUserSelected ? CheckCircle : Users}
          iconClassName="bg-success/10 text-success"
        />
        <StatCard
          label={isUserSelected ? "Revoked" : "Achievements on this page"}
          value={
            hasStats
              ? isUserSelected
                ? countActions(["revoked", "vc_failed"])
                : countUnique(globalLogs.map((log) => log.achievement_name))
              : "—"
          }
          icon={isUserSelected ? XCircle : Award}
          iconClassName="bg-destructive/10 text-destructive"
        />
      </div>

      <section className="space-y-4">
        <h2 className="border-b pb-3 text-lg font-semibold text-foreground">
          {isUserSelected ? "History" : "Recently issued achievements"}
        </h2>

        {!isUserSelected && (
          <TableTop
            onSearchText={setGlobalSearch}
            searchPlaceholder="Search this page by muid, name or achievement"
          />
        )}

        <Table
          rows={logs as unknown as Data[]}
          isLoading={activeQuery.isLoading}
          error={activeQuery.error}
          onRetry={() => activeQuery.refetch()}
          emptyMessage={emptyMessage}
          page={isUserSelected ? 1 : page}
          perPage={isUserSelected ? 10 : perPage}
          columnOrder={columnOrder}
          customCellRender={customCellRender}
        >
          <THead
            columnOrder={columnOrder}
            onIconClick={handleSort}
            action={false}
            sort={`${sortOrder === "desc" ? "-" : ""}${sortBy ?? "created_at"}`}
          />
          {!isUserSelected && pagination && (
            <Pagination
              currentPage={page}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
              perPage={perPage}
              perPageOptions={[10, 20, 50, 100]}
              onPerPageChange={(value) => {
                setPerPage(value);
                setPage(1);
              }}
              totalCount={pagination.total}
              currentPageCount={globalLogs.length}
            />
          )}
          <Blank />
        </Table>
      </section>
    </div>
  );
}
