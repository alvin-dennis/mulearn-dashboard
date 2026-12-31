"use client";

import { AlertTriangle, CheckCircle2, Shield, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import Table, { type Data } from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  formatDateOnly,
  TeamBadge,
  TeamFilterSelect,
  type TLeaveRequest,
  type TTeamRef,
  useManageLeaves,
} from "@/features/intern";
import { LeaveEvaluateDialog } from "./components/leave-evaluate-dialog";

export function LeaveReviewsPageClient() {
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [teamFilter, setTeamFilter] = useState("ALL");
  const [includeFormer, setIncludeFormer] = useState(false);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Review states
  const [selectedLeave, setSelectedLeave] = useState<TLeaveRequest | null>(
    null,
  );
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [reviewNote, setReviewNote] = useState("");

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

  const {
    data: listData,
    isLoading,
    error,
    refetch,
  } = useManageLeaves({
    page,
    perPage,
    // Backend has no status filter, but `status` is a search field, so the
    // status dropdown goes through `search` (one param: text or status).
    search: searchText || (statusFilter === "ALL" ? undefined : statusFilter),
    team_id: teamFilter === "ALL" ? undefined : teamFilter,
    include_former: includeFormer || undefined,
    sortBy,
    sortOrder,
  });

  const totalPages = listData?.pagination?.totalPages ?? 1;
  const totalCount = listData?.pagination?.count ?? 0;

  const rows = useMemo(
    () => (listData?.data ?? []) as unknown as Data[],
    [listData],
  );

  const columnOrder = [
    {
      column: "user_name",
      Label: "Intern Name",
      isSortable: false,
      wrap: (data: string, _id: string, row: Data) => (
        <div className="flex flex-col">
          <span className="font-semibold text-foreground text-sm">
            {String(
              data ||
                (row as unknown as { full_name?: string }).full_name ||
                "Unknown",
            )}
          </span>
          <span className="text-xs text-muted-foreground font-medium leading-none mt-1">
            {String(row.user_muid || row.muid || "")}
          </span>
        </div>
      ),
    },
    {
      column: "team",
      Label: "Team",
      isSortable: false,
      // Table stringifies object cells, so read the team from the row.
      wrap: (_data: string, _id: string, row: Data) => (
        <TeamBadge team={row.team as unknown as TTeamRef | null} />
      ),
    },
    {
      column: "leave_type",
      Label: "Leave Type",
      isSortable: false,
      wrap: (data: string) => (
        <Badge variant="outline" className="font-medium text-muted-foreground">
          {String(data)}
        </Badge>
      ),
    },
    {
      column: "start_date",
      Label: "Start Date",
      isSortable: false,
      wrap: (data: string) => (
        <span className="text-xs font-bold text-foreground">
          {formatDateOnly(data)}
        </span>
      ),
    },
    {
      column: "end_date",
      Label: "End Date",
      isSortable: false,
      wrap: (data: string) => (
        <span className="text-xs font-bold text-foreground">
          {formatDateOnly(data)}
        </span>
      ),
    },
    {
      column: "duration_days",
      Label: "Days",
      isSortable: false,
      wrap: (data: string, _id: string, row: Data) => {
        let days = data ? Number(data) : null;
        if ((!days || Number.isNaN(days)) && row.start_date && row.end_date) {
          const start = new Date(row.start_date as string);
          const end = new Date(row.end_date as string);
          start.setHours(0, 0, 0, 0);
          end.setHours(0, 0, 0, 0);
          const diffTime = end.getTime() - start.getTime();
          const diffDays =
            Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24))) + 1;
          days = diffDays;
        }
        return (
          <span className="text-xs font-bold text-foreground">
            {days ? `${days} day${days > 1 ? "s" : ""}` : "-"}
          </span>
        );
      },
    },
    {
      column: "status",
      Label: "Status",
      isSortable: true,
      wrap: (data: string) => {
        switch (data) {
          case "APPROVED":
            return (
              <Badge
                variant="outline"
                className="gap-1.5 text-success border-success/30"
              >
                <CheckCircle2 className="w-3 h-3" /> Approved
              </Badge>
            );
          case "REJECTED":
            return (
              <Badge
                variant="outline"
                className="gap-1.5 text-destructive border-destructive/30"
              >
                <XCircle className="w-3 h-3" /> Rejected
              </Badge>
            );
          case "CANCELLED":
            return (
              <Badge
                variant="outline"
                className="gap-1.5 text-muted-foreground border-border"
              >
                <Shield className="w-3 h-3" /> Cancelled
              </Badge>
            );
          default:
            return (
              <Badge
                variant="outline"
                className="gap-1.5 text-warning border-warning/30"
              >
                <AlertTriangle className="w-3 h-3" /> Pending
              </Badge>
            );
        }
      },
    },
  ];

  const handleCloseDialog = () => {
    setIsReviewOpen(false);
    setReviewNote("");
    setSelectedLeave(null);
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title="Leave Reviews"
        description="Approve or reject leave requests from interns."
      />

      <div>
        <TableTop
          onSearchText={(text) => {
            setSearchText(text);
            setStatusFilter("ALL");
            setPage(1);
          }}
          searchPlaceholder="Search by name or muid"
          searchValue={searchText}
          filters={
            <>
              <TeamFilterSelect
                value={teamFilter}
                onChange={(v) => {
                  setTeamFilter(v);
                  setPage(1);
                }}
                className="rounded-full sm:w-[160px]"
              />
              <div className="flex items-center gap-2">
                <Checkbox
                  id="leave-include-former"
                  checked={includeFormer}
                  onCheckedChange={(c) => {
                    setIncludeFormer(c === true);
                    setPage(1);
                  }}
                />
                <Label
                  htmlFor="leave-include-former"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Include former
                </Label>
              </div>
              <Select
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v);
                  setSearchText("");
                  setPage(1);
                }}
              >
                <SelectTrigger
                  aria-label="Status"
                  className="rounded-full sm:w-[140px]"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="ALL">All leaves</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </>
          }
        />

        <Table
          rows={rows}
          isLoading={isLoading}
          error={error}
          onRetry={() => refetch()}
          emptyMessage={
            searchText || statusFilter !== "ALL" || teamFilter !== "ALL"
              ? "No leave requests match these filters."
              : "No leave requests yet."
          }
          page={page}
          perPage={perPage}
          columnOrder={columnOrder}
          id={["id"]}
          slNoCellClassName="font-semibold text-muted-foreground/40 w-16"
          customActionRender={(row) => (
            <Button
              size="sm"
              variant="plain"
              onClick={() => {
                setSelectedLeave(row as unknown as TLeaveRequest);
                setReviewNote(row.review_note ? String(row.review_note) : "");
                setIsReviewOpen(true);
              }}
              className="font-semibold text-xs px-3 h-7.5"
            >
              {row.status === "PENDING" ? "Evaluate" : "View"}
            </Button>
          )}
        >
          <THead
            columnOrder={columnOrder}
            onIconClick={handleSort}
            action
            sort={sortBy && `${sortOrder === "desc" ? "-" : ""}${sortBy}`}
          />
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            perPage={perPage}
            totalCount={totalCount}
            onPageChange={setPage}
            onPerPageChange={(size) => {
              setPerPage(size);
              setPage(1);
            }}
          />
        </Table>
      </div>

      <LeaveEvaluateDialog
        selectedLeave={selectedLeave}
        reviewNote={reviewNote}
        isOpen={isReviewOpen}
        onOpenChange={setIsReviewOpen}
        onReviewNoteChange={setReviewNote}
        onClose={handleCloseDialog}
      />
    </div>
  );
}
