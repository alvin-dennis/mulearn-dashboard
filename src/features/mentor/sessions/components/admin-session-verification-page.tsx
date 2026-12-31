"use client";

import {
  Ban,
  CalendarClock,
  CheckCircle,
  Clock,
  Filter,
  Repeat,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import ReusableTable, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatDateTime } from "@/lib/datetime";
import { useAdminSessions } from "../hooks/use-sessions";
import type { Session } from "../schemas";
import { ApproveSessionDialog } from "./approve-session-dialog";

// ─── Status badge helper ───────────────────────────────────────────────────────

const STATUS_STYLES: Record<string, string> = {
  SCHEDULED: "app-status-accepted",
  PENDING_APPROVAL: "app-status-shortlisted",
  COMPLETED: "app-status-applied",
  CANCELLED: "app-status-withdrawn",
  REJECTED: "app-status-rejected",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <Badge
      variant="outline"
      className={
        STATUS_STYLES[status] ||
        "bg-muted text-muted-foreground border-border hover:bg-muted"
      }
    >
      {status.replace(/_/g, " ")}
    </Badge>
  );
}

// ─── Stats card ────────────────────────────────────────────────────────────────

function StatCard({
  label,
  count,
  icon: Icon,
  colorClass,
}: {
  label: string;
  count: number;
  icon: React.ElementType;
  colorClass: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-sm">
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-lg ${colorClass}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-2xl font-bold leading-none">{count}</p>
        <p className="mt-1 text-xs font-medium text-muted-foreground">
          {label}
        </p>
      </div>
    </div>
  );
}

// ─── Session table ─────────────────────────────────────────────────────────────

const COLUMN_ORDER = [
  { column: "title", Label: "Title", isSortable: false },
  { column: "created_by_name", Label: "Mentor", isSortable: false },
  { column: "ig_name", Label: "Interest Group", isSortable: false },
  { column: "mode", Label: "Mode", isSortable: false },
  { column: "starts_at", Label: "Starts At", isSortable: false },
  { column: "status", Label: "Status", isSortable: false },
];

const PER_PAGE = 10;

function SessionVerificationTable({
  sessions = [],
  isLoading,
  error,
  onRetry,
  emptyMessage,
  onApprove,
  page,
  totalPages,
  totalCount,
  onPageChange,
}: {
  sessions: Session[] | undefined;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  emptyMessage: string;
  onApprove: (s: Session, action: "approve" | "reject" | "cancel") => void;
  page: number;
  totalPages: number;
  totalCount: number;
  onPageChange: (page: number) => void;
}) {
  const customCellRender = (column: string, rawRow: Data) => {
    const row = rawRow as unknown as Session;
    if (column === "title") {
      return (
        <div className="flex flex-col gap-1">
          <span className="truncate font-medium">{row.title}</span>
          {row.is_recurring && (
            <Badge
              variant="outline"
              className="w-fit text-xs h-5 px-2 py-0 border-brand-blue/20 bg-brand-blue/10 text-brand-blue"
            >
              <Repeat className="mr-1 size-3" aria-hidden="true" />
              Recurring
            </Badge>
          )}
        </div>
      );
    }
    if (column === "created_by_name") {
      return (
        <span className="text-foreground font-medium">
          {row.created_by_name ?? row.created_by ?? "—"}
        </span>
      );
    }
    if (column === "ig_name") {
      return (
        <Badge variant="outline">
          {row.ig_name ?? row.entity_name ?? "Global"}
        </Badge>
      );
    }
    if (column === "mode") {
      return row.mode ? (
        <span className="text-sm capitalize">{row.mode.toLowerCase()}</span>
      ) : (
        <span className="text-muted-foreground text-sm">—</span>
      );
    }
    if (column === "starts_at") {
      return (
        <span className="text-sm text-muted-foreground whitespace-nowrap">
          {row.starts_at ? formatDateTime(row.starts_at) : "Not scheduled"}
        </span>
      );
    }
    if (column === "status") {
      return <StatusBadge status={row.status ?? "PENDING_APPROVAL"} />;
    }
    return null;
  };

  const customActionRender = (rawRow: Data) => {
    const row = rawRow as unknown as Session;
    const status = row.status ?? "PENDING_APPROVAL";
    const isPending = status === "PENDING_APPROVAL";
    const isScheduled = status === "SCHEDULED";

    return (
      <div className="flex items-center justify-end gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-success hover:bg-success/10 hover:text-success disabled:opacity-40"
              onClick={() => onApprove(row, "approve")}
              disabled={!isPending}
              aria-label="Approve session"
            >
              <CheckCircle className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {isPending ? "Approve Session" : "Already processed"}
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="plain-destructive"
              size="icon"
              className="h-8 w-8 disabled:opacity-40"
              onClick={() => onApprove(row, "reject")}
              disabled={!isPending}
              aria-label="Reject session"
            >
              <XCircle className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {isPending ? "Reject Session" : "Already processed"}
          </TooltipContent>
        </Tooltip>

        {/* Cancel / unpublish a live (scheduled) session — post-moderation. */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="plain-destructive"
              size="icon"
              className="h-8 w-8 disabled:opacity-40"
              onClick={() => onApprove(row, "cancel")}
              disabled={!isScheduled}
              aria-label="Cancel or unpublish session"
            >
              <Ban className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {isScheduled ? "Cancel / Unpublish" : "Only scheduled sessions"}
          </TooltipContent>
        </Tooltip>
      </div>
    );
  };

  return (
    <ReusableTable
      rows={sessions as unknown as Data[]}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      emptyMessage={emptyMessage}
      page={page}
      perPage={PER_PAGE}
      columnOrder={COLUMN_ORDER}
      id={["id"]}
      customCellRender={customCellRender}
      customActionRender={customActionRender}
    >
      <THead columnOrder={COLUMN_ORDER} onIconClick={() => {}} action />
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        perPage={PER_PAGE}
        totalCount={totalCount}
        onPageChange={onPageChange}
      />
      <Blank />
    </ReusableTable>
  );
}

// ─── Page component ────────────────────────────────────────────────────────────

export function AdminSessionVerificationPage() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("pending");
  const [approveState, setApproveState] = useState<{
    session: Session;
    action: "approve" | "reject" | "cancel";
  } | null>(null);

  const [pendingPage, setPendingPage] = useState(1);
  const [scheduledPage, setScheduledPage] = useState(1);
  const [rejectedPage, setRejectedPage] = useState(1);
  const [allPage, setAllPage] = useState(1);

  const {
    data: pendingResult,
    isLoading: pendingLoading,
    error: pendingError,
    refetch: refetchPending,
  } = useAdminSessions({
    status: "PENDING_APPROVAL",
    search: search || undefined,
    page: pendingPage,
    perPage: PER_PAGE,
  });

  const {
    data: scheduledResult,
    isLoading: scheduledLoading,
    error: scheduledError,
    refetch: refetchScheduled,
  } = useAdminSessions({
    status: "SCHEDULED",
    search: search || undefined,
    page: scheduledPage,
    perPage: PER_PAGE,
  });

  const {
    data: rejectedResult,
    isLoading: rejectedLoading,
    error: rejectedError,
    refetch: refetchRejected,
  } = useAdminSessions({
    status: "REJECTED",
    search: search || undefined,
    page: rejectedPage,
    perPage: PER_PAGE,
  });

  const {
    data: allResult,
    isLoading: allLoading,
    error: allError,
    refetch: refetchAll,
  } = useAdminSessions({
    search: search || undefined,
    page: allPage,
    perPage: PER_PAGE,
  });

  const pendingSessions = pendingResult?.data ?? [];
  const scheduledSessions = scheduledResult?.data ?? [];
  const rejectedSessions = rejectedResult?.data ?? [];
  const allSessions = allResult?.data ?? [];

  const pendingPagination = pendingResult?.pagination ?? {
    count: 0,
    totalPages: 1,
    isNext: false,
    isPrev: false,
  };
  const scheduledPagination = scheduledResult?.pagination ?? {
    count: 0,
    totalPages: 1,
    isNext: false,
    isPrev: false,
  };
  const rejectedPagination = rejectedResult?.pagination ?? {
    count: 0,
    totalPages: 1,
    isNext: false,
    isPrev: false,
  };
  const allPagination = allResult?.pagination ?? {
    count: 0,
    totalPages: 1,
    isNext: false,
    isPrev: false,
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div className="space-y-6 p-6">
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <CalendarClock className="h-6 w-6 text-primary" />
              Session Verification
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Review, approve, or reject mentor-submitted sessions.
            </p>
          </div>

          {/* Search */}
          <SearchBar
            size="md"
            showButton={false}
            className="sm:w-72"
            placeholder="Search by title or mentor…"
            onSearch={(text) => {
              setSearch(text);
              setPendingPage(1);
              setScheduledPage(1);
              setRejectedPage(1);
              setAllPage(1);
            }}
          />
        </div>

        {/* ── Stats row ──────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Pending Approval"
            count={pendingPagination.count}
            icon={Clock}
            colorClass="bg-warning/10 text-warning"
          />
          <StatCard
            label="Scheduled (Approved)"
            count={scheduledPagination.count}
            icon={CheckCircle}
            colorClass="bg-success/10 text-success"
          />
          <StatCard
            label="Rejected"
            count={rejectedPagination.count}
            icon={XCircle}
            colorClass="bg-destructive/10 text-destructive"
          />
        </div>

        {/* ── Tabs ───────────────────────────────────────────────────────── */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          {/* Mobile Tab Select Dropdown */}
          <div className="md:hidden pb-4">
            <Select value={activeTab} onValueChange={setActiveTab}>
              <SelectTrigger
                id="session-verification-tab-select"
                className="w-full"
              >
                <SelectValue placeholder="Select Tab" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">
                  Pending ({pendingPagination.count})
                </SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="all">All Sessions</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <TabsList>
              <TabsTrigger value="pending" id="tab-pending">
                Pending
                {pendingPagination.count > 0 && (
                  <Badge variant="outline" className="app-status-applied ml-2">
                    {pendingPagination.count}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="scheduled" id="tab-scheduled">
                Scheduled
              </TabsTrigger>
              <TabsTrigger value="rejected" id="tab-rejected">
                Rejected
              </TabsTrigger>
              <TabsTrigger value="all" id="tab-all">
                All Sessions
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Pending */}
          <TabsContent value="pending" className="mt-4">
            <SessionVerificationTable
              sessions={pendingSessions}
              isLoading={pendingLoading}
              error={pendingError}
              onRetry={() => refetchPending()}
              emptyMessage={
                search
                  ? "No pending sessions match your search."
                  : "No sessions are waiting for approval."
              }
              onApprove={(s, action) => setApproveState({ session: s, action })}
              page={pendingPage}
              totalPages={pendingPagination.totalPages}
              totalCount={pendingPagination.count}
              onPageChange={setPendingPage}
            />
          </TabsContent>

          {/* Scheduled */}
          <TabsContent value="scheduled" className="mt-4">
            <SessionVerificationTable
              sessions={scheduledSessions}
              isLoading={scheduledLoading}
              error={scheduledError}
              onRetry={() => refetchScheduled()}
              emptyMessage={
                search
                  ? "No scheduled sessions match your search."
                  : "No sessions are scheduled."
              }
              onApprove={(s, action) => setApproveState({ session: s, action })}
              page={scheduledPage}
              totalPages={scheduledPagination.totalPages}
              totalCount={scheduledPagination.count}
              onPageChange={setScheduledPage}
            />
          </TabsContent>

          {/* Rejected */}
          <TabsContent value="rejected" className="mt-4">
            <SessionVerificationTable
              sessions={rejectedSessions}
              isLoading={rejectedLoading}
              error={rejectedError}
              onRetry={() => refetchRejected()}
              emptyMessage={
                search
                  ? "No rejected sessions match your search."
                  : "No sessions have been rejected."
              }
              onApprove={(s, action) => setApproveState({ session: s, action })}
              page={rejectedPage}
              totalPages={rejectedPagination.totalPages}
              totalCount={rejectedPagination.count}
              onPageChange={setRejectedPage}
            />
          </TabsContent>

          {/* All */}
          <TabsContent value="all" className="mt-4">
            <SessionVerificationTable
              sessions={allSessions}
              isLoading={allLoading}
              error={allError}
              onRetry={() => refetchAll()}
              emptyMessage={
                search
                  ? "No sessions match your search."
                  : "Mentors haven't created any sessions yet."
              }
              onApprove={(s, action) => setApproveState({ session: s, action })}
              page={allPage}
              totalPages={allPagination.totalPages}
              totalCount={allPagination.count}
              onPageChange={setAllPage}
            />
          </TabsContent>
        </Tabs>

        {/* ── Approve / Reject dialog ────────────────────────────────────── */}
        <ApproveSessionDialog
          session={approveState?.session ?? null}
          action={approveState?.action ?? "approve"}
          open={!!approveState}
          onOpenChange={(v) => !v && setApproveState(null)}
        />
      </div>
    </TooltipProvider>
  );
}
