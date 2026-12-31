"use client";

import { useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import Table from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { StateDisplay } from "@/components/ui/state-display";
import { formatShortDate, formatTime } from "@/lib/datetime";
import { formatSessionType } from "@/lib/enum-casing";
import { useMyRequests } from "../hooks/use-student-requests";

function getStatusColor(status: string) {
  switch (status) {
    case "REQUESTED":
      return "warning";
    case "APPROVED":
    case "SCHEDULED":
      return "success";
    case "REJECTED":
      return "destructive";
    default:
      return "outline";
  }
}

function formatMode(mode: string | null | undefined) {
  if (!mode) return "Unknown";
  return mode.charAt(0).toUpperCase() + mode.slice(1).toLowerCase();
}

/** No type = a global (any-IG) request. */
function sessionTypeLabel(type: string | undefined) {
  return type ? formatSessionType(type) : "Global";
}

const COLUMNS = [
  { column: "title", Label: "Title", isSortable: false },
  { column: "entity", Label: "Entity", isSortable: false },
  { column: "mode", Label: "Mode", isSortable: false },
  { column: "proposed_time", Label: "Proposed Time", isSortable: false },
  { column: "status", Label: "Status", isSortable: false },
];

export function MyRequestsList() {
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useMyRequests({
    pageIndex: page,
    perPage: 10,
  });

  const requests = data?.data ?? [];
  const totalPages = data?.totalPages ?? 1;
  const totalCount = data?.totalCount;

  if (requests.length === 0 && !error && !isLoading) {
    return (
      <StateDisplay
        variant="no-results"
        title="No requests yet"
        description="Sessions you ask a mentor for will show up here."
      />
    );
  }

  return (
    <Table
      rows={requests.map((r) => ({ id: r.id }))}
      isLoading={isLoading}
      error={error}
      onRetry={() => refetch()}
      page={page}
      perPage={10}
      columnOrder={COLUMNS}
      customCellRender={(column, row) => {
        const req = requests.find((r) => r.id === row.id);
        if (!req) return null;
        if (column === "title") {
          return (
            <div className="font-medium">
              {req.title}
              {req.description && (
                <p className="mt-1 max-w-xs truncate text-xs font-normal text-muted-foreground">
                  {req.description}
                </p>
              )}
            </div>
          );
        }
        if (column === "entity") {
          return (
            <div>
              {req.entity_name ? (
                req.entity_name
              ) : (
                <span className="text-muted-foreground">Global</span>
              )}
              <div className="mt-0.5 text-xs text-muted-foreground">
                {sessionTypeLabel(req.session_type)}
              </div>
            </div>
          );
        }
        if (column === "mode") {
          return <Badge variant="outline">{formatMode(req.mode)}</Badge>;
        }
        if (column === "proposed_time") {
          return (
            <div>
              <div className="text-sm">{formatShortDate(req.starts_at)}</div>
              <div className="text-xs text-muted-foreground">
                {formatTime(req.starts_at)} – {formatTime(req.ends_at)}
              </div>
            </div>
          );
        }
        if (column === "status") {
          return (
            <div>
              <Badge variant={getStatusColor(req.status ?? "Pending")}>
                {formatMode(req.status?.replace(/_/g, " "))}
              </Badge>
              {req.status === "REJECTED" && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Declined by the mentors.
                </p>
              )}
              {req.status === "SCHEDULED" && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Approved! your session is live.
                </p>
              )}
            </div>
          );
        }
        return null;
      }}
    >
      <THead columnOrder={COLUMNS} onIconClick={() => {}} action={false} />
      {totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
          perPage={10}
          totalCount={totalCount}
        />
      )}
    </Table>
  );
}
