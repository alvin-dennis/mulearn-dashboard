"use client";

import {
  CheckCircle,
  Copy,
  CornerDownRight,
  MapPin,
  Pencil,
  Plus,
  Repeat,
  Star,
  Trash,
  Users,
  Video,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import Pagination from "@/components/dashboard/table/pagination";
import Table from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { usePersonaCurrent } from "@/features/mentor/hooks/use-persona";
import { useTaskIgDropdown } from "@/features/mentor/tasks/hooks/use-mentor-tasks";
import { usePermissions } from "@/hooks/use-permissions";
import { ASSOCIATE_MANAGEMENT_ROLES } from "@/lib/auth/roles";
import { formatDateTime } from "@/lib/datetime";
import {
  useCompleteSession,
  useDeleteSession,
  usePendingSessions,
  useSessions,
} from "../hooks/use-sessions";
import { scopeOptions } from "../lib/session-scope";
import type { Session } from "../schemas";
import { ApproveSessionDialog } from "./approve-session-dialog";
import { IncomingRequestsList } from "./incoming-requests-list";
import { KarmaAwardDialog } from "./karma-award-dialog";
import { getSessionAccess } from "./session-access";
import { SessionCreateDialog } from "./session-create-dialog";
import { SessionEditSheet } from "./session-edit-sheet";
import { SessionParticipantsDialog } from "./session-participants-dialog";

const STATUS_STYLES: Record<string, string> = {
  SCHEDULED: "app-status-accepted",
  PENDING_APPROVAL: "app-status-shortlisted",
  COMPLETED: "app-status-applied",
  CANCELLED: "app-status-withdrawn",
  REJECTED: "app-status-rejected",
};

const TERMINAL = new Set(["COMPLETED", "CANCELLED", "REJECTED"]);

function SessionActions({
  session,
  isAdmin,
  onEdit,
  onParticipants,
  onComplete,
  onApprove,
  onKarma,
  onDelete,
}: {
  session: Session;
  isAdmin: boolean;
  onEdit: (s: Session) => void;
  onParticipants: (s: Session) => void;
  onComplete: (s: Session) => void;
  onApprove: (s: Session, action: "approve" | "reject") => void;
  onKarma: (s: Session) => void;
  onDelete: (s: Session) => void;
}) {
  const status = session.status || "PENDING_APPROVAL";
  const { meetingUrl, mapUrl } = getSessionAccess(
    session.mode,
    session.meeting_link,
    session.venue,
  );

  return (
    <div className="flex items-center justify-end gap-1">
      {meetingUrl && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-primary hover:text-primary"
              aria-label="Join meeting"
              onClick={() =>
                window.open(meetingUrl, "_blank", "noopener,noreferrer")
              }
            >
              <Video className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Join meeting</TooltipContent>
        </Tooltip>
      )}

      {mapUrl && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-primary hover:text-primary"
              aria-label="View location on map"
              onClick={() =>
                window.open(mapUrl, "_blank", "noopener,noreferrer")
              }
            >
              <MapPin className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>View location</TooltipContent>
        </Tooltip>
      )}

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={(e) => {
              if (status !== "SCHEDULED") {
                e.preventDefault();
                return;
              }
              navigator.clipboard.writeText(session.id);
              toast.success("Session ID copied to clipboard!");
            }}
            disabled={status !== "SCHEDULED"}
          >
            <Copy className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Copy Session ID</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={() => onEdit(session)}
            disabled={TERMINAL.has(status)}
          >
            <Pencil className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Edit</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={() => onParticipants(session)}
          >
            <Users className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Participants</TooltipContent>
      </Tooltip>

      {status === "SCHEDULED" && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-success hover:bg-success/10 hover:text-success"
              onClick={() => onComplete(session)}
            >
              <CheckCircle className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Mark Complete</TooltipContent>
        </Tooltip>
      )}

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="plain-destructive"
            size="icon"
            className="h-8 w-8"
            onClick={() => onDelete(session)}
          >
            <Trash className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Delete</TooltipContent>
      </Tooltip>

      {isAdmin && status === "COMPLETED" && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-warning hover:bg-warning/10 hover:text-warning"
              onClick={() => onKarma(session)}
            >
              <Star className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Award Karma</TooltipContent>
        </Tooltip>
      )}

      {isAdmin && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="ml-1">
              Status
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {status === "SCHEDULED" || status === "PENDING_APPROVAL" ? (
              <>
                <DropdownMenuItem onClick={() => onApprove(session, "approve")}>
                  Approve / Complete
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onApprove(session, "reject")}
                  className="text-destructive"
                >
                  Reject / Cancel
                </DropdownMenuItem>
              </>
            ) : (
              <DropdownMenuItem disabled>
                No transitions available
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

const COLUMNS = [
  { column: "title", Label: "Title", isSortable: false },
  { column: "ig", Label: "IG", isSortable: false },
  { column: "starts_at", Label: "Starts At", isSortable: false },
  { column: "status", Label: "Status", isSortable: false },
];

function SessionCells({
  session,
  column,
}: {
  session: Session;
  column: string;
}) {
  const status = session.status || "PENDING_APPROVAL";
  if (column === "title") {
    return (
      <div className="flex flex-col gap-1 font-medium">
        <span>{session.title}</span>
        {session.is_recurring && (
          <div className="flex items-center gap-1">
            {!session.parent_session_id ? (
              <Badge
                variant="outline"
                className="h-5 border-brand-blue/20 bg-brand-blue/10 px-2 py-0 text-xs text-brand-blue"
              >
                <Repeat className="mr-1 size-3" aria-hidden="true" />
                Repeating series
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="h-5 px-2 py-0 text-xs text-muted-foreground"
              >
                <CornerDownRight className="mr-1 size-3" aria-hidden="true" />
                Part of a series
              </Badge>
            )}
          </div>
        )}
      </div>
    );
  }
  if (column === "ig") {
    return (
      <Badge variant="outline">
        {session.ig_name ?? session.entity_name ?? "Global"}
      </Badge>
    );
  }
  if (column === "starts_at") {
    return (
      <span className="text-sm text-muted-foreground">
        {session.starts_at
          ? formatDateTime(session.starts_at)
          : "Not scheduled"}
      </span>
    );
  }
  if (column === "status") {
    return (
      <Badge
        variant="outline"
        className={
          STATUS_STYLES[status] ||
          "border-border bg-muted text-muted-foreground hover:bg-muted"
        }
      >
        {status.replace(/_/g, " ")}
      </Badge>
    );
  }
  return null;
}

function SessionTable({
  sessions,
  isLoading,
  error,
  onRetry,
  isAdmin,
  pageIndex,
  totalPages,
  totalCount,
  onPageChange,
  onEdit,
  onParticipants,
  onComplete,
  onApprove,
  onKarma,
  onDelete,
}: {
  sessions: Session[] | undefined;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  isAdmin: boolean;
  pageIndex?: number;
  totalPages?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onEdit: (s: Session) => void;
  onParticipants: (s: Session) => void;
  onComplete: (s: Session) => void;
  onApprove: (s: Session, action: "approve" | "reject") => void;
  onKarma: (s: Session) => void;
  onDelete: (s: Session) => void;
}) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (error && !sessions) {
    return (
      <QueryErrorState
        title="We couldn't load your sessions"
        error={error}
        onRetry={onRetry}
      />
    );
  }

  if (!sessions || sessions.length === 0) {
    return (
      <StateDisplay
        variant="no-results"
        size="sm"
        className="min-h-50"
        title="No sessions here yet"
        description="Sessions you create will show up in this list."
      />
    );
  }

  return (
    <Table
      rows={sessions.map((s) => ({ id: s.id }))}
      page={pageIndex ?? 1}
      perPage={10}
      columnOrder={COLUMNS}
      id={["id"]}
      customCellRender={(column, row) => {
        const s = sessions.find((x) => x.id === row.id);
        return s ? <SessionCells session={s} column={column} /> : null;
      }}
      customActionRender={(row) => {
        const s = sessions.find((x) => x.id === row.id);
        if (!s) return null;
        return (
          <SessionActions
            session={s}
            isAdmin={isAdmin}
            onEdit={onEdit}
            onParticipants={onParticipants}
            onComplete={onComplete}
            onApprove={onApprove}
            onKarma={onKarma}
            onDelete={onDelete}
          />
        );
      }}
    >
      <THead columnOrder={COLUMNS} onIconClick={() => {}} action />
      {onPageChange &&
      pageIndex !== undefined &&
      totalPages !== undefined &&
      totalPages > 1 ? (
        <Pagination
          currentPage={pageIndex}
          totalPages={totalPages}
          onPageChange={onPageChange}
          perPage={10}
          totalCount={totalCount}
        />
      ) : null}
    </Table>
  );
}

export function SessionsPage() {
  const { hasRole } = usePermissions();
  const isAdmin = hasRole(ASSOCIATE_MANAGEMENT_ROLES);
  const searchParams = useSearchParams();
  const defaultTab = searchParams.get("tab") || "upcoming";

  const [upcomingPage, setUpcomingPage] = useState(1);
  const [allPage, setAllPage] = useState(1);
  const perPage = 10;

  const [createOpen, setCreateOpen] = useState(false);
  const [editSession, setEditSession] = useState<Session | null>(null);
  const [participantsSession, setParticipantsSession] =
    useState<Session | null>(null);
  const [completeTarget, setCompleteTarget] = useState<Session | null>(null);
  const [approveState, setApproveState] = useState<{
    session: Session;
    action: "approve" | "reject";
  } | null>(null);
  const [karmaSession, setKarmaSession] = useState<Session | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Session | null>(null);

  // The top bar already loads the persona and the create form the groups, so
  // `false` only reads the cached persona. Unknown means not blocked.
  const { data: persona } = usePersonaCurrent(false);
  const { data: myIgs } = useTaskIgDropdown();
  const hasNoScope =
    !!persona &&
    !!myIgs &&
    myIgs.length === 0 &&
    scopeOptions(persona.available_scopes ?? []).length === 0;

  // Server-side status filter for Upcoming tab (SCHEDULED)
  const {
    data: upcomingResult,
    isLoading: upcomingLoading,
    error: upcomingError,
    refetch: refetchUpcoming,
  } = useSessions({
    status: "SCHEDULED",
    page: upcomingPage,
    perPage,
  });

  // Server-side paginated query for All Sessions tab
  const {
    data: allResult,
    isLoading: allLoading,
    error: allError,
    refetch: refetchAll,
  } = useSessions({
    page: allPage,
    perPage,
  });

  const {
    data: pendingResult,
    isLoading: pendingLoading,
    error: pendingError,
    refetch: refetchPending,
  } = usePendingSessions(isAdmin);
  const pending = pendingResult?.data;

  const { mutate: deleteSession, isPending: isDeleting } = useDeleteSession();
  const { mutate: completeSession, isPending: isCompleting } =
    useCompleteSession();

  const sharedHandlers = {
    onEdit: setEditSession,
    onParticipants: setParticipantsSession,
    onComplete: setCompleteTarget,
    onApprove: (s: Session, action: "approve" | "reject") =>
      setApproveState({ session: s, action }),
    onKarma: setKarmaSession,
    onDelete: setDeleteTarget,
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-bold">Sessions</h1>
          <div className="flex flex-col items-start gap-1 sm:items-end">
            <Button
              onClick={() => setCreateOpen(true)}
              disabled={hasNoScope}
              aria-describedby={hasNoScope ? "new-session-hint" : undefined}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Session
            </Button>
            {hasNoScope && (
              <p
                id="new-session-hint"
                className="max-w-xs text-xs text-muted-foreground sm:text-right"
              >
                You don't mentor an interest group, campus or company yet. Ask a
                µLearn admin to assign you to one.
              </p>
            )}
          </div>
        </div>

        <Tabs defaultValue={defaultTab}>
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="all">All Sessions</TabsTrigger>
            <TabsTrigger value="requests">Student Requests</TabsTrigger>
            {isAdmin && (
              <TabsTrigger value="pending">
                Pending
                {pending && pending.length > 0 && (
                  <Badge variant="outline" className="app-status-applied ml-2">
                    {pending.length}
                  </Badge>
                )}
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="upcoming" className="mt-4">
            <SessionTable
              sessions={upcomingResult?.data}
              isLoading={upcomingLoading}
              error={upcomingError}
              onRetry={refetchUpcoming}
              isAdmin={isAdmin}
              pageIndex={upcomingPage}
              totalPages={upcomingResult?.totalPages}
              totalCount={upcomingResult?.totalCount}
              onPageChange={setUpcomingPage}
              {...sharedHandlers}
            />
          </TabsContent>

          <TabsContent value="all" className="mt-4">
            <SessionTable
              sessions={allResult?.data}
              isLoading={allLoading}
              error={allError}
              onRetry={refetchAll}
              isAdmin={isAdmin}
              pageIndex={allPage}
              totalPages={allResult?.totalPages}
              totalCount={allResult?.totalCount}
              onPageChange={setAllPage}
              {...sharedHandlers}
            />
          </TabsContent>

          {isAdmin && (
            <TabsContent value="pending" className="mt-4">
              <SessionTable
                sessions={pending}
                isLoading={pendingLoading}
                error={pendingError}
                onRetry={refetchPending}
                isAdmin={isAdmin}
                {...sharedHandlers}
              />
            </TabsContent>
          )}

          <TabsContent value="requests" className="mt-4">
            <IncomingRequestsList />
          </TabsContent>
        </Tabs>

        <SessionCreateDialog open={createOpen} onOpenChange={setCreateOpen} />
        <SessionEditSheet
          session={editSession}
          open={!!editSession}
          onOpenChange={(v) => !v && setEditSession(null)}
        />
        <SessionParticipantsDialog
          session={participantsSession}
          open={!!participantsSession}
          onOpenChange={(v) => !v && setParticipantsSession(null)}
        />
        <ApproveSessionDialog
          session={approveState?.session ?? null}
          action={approveState?.action ?? "approve"}
          open={!!approveState}
          onOpenChange={(v) => !v && setApproveState(null)}
        />
        <KarmaAwardDialog
          session={karmaSession}
          open={!!karmaSession}
          onOpenChange={(v) => !v && setKarmaSession(null)}
        />
        <ConfirmDialog
          open={!!completeTarget}
          onOpenChange={(v) => !v && setCompleteTarget(null)}
          title={
            completeTarget
              ? `Mark ${completeTarget.title} as completed?`
              : "Mark this session as completed?"
          }
          description="This updates attendance and contributed minutes."
          confirmLabel="Mark complete"
          variant="success"
          isPending={isCompleting}
          onConfirm={() => {
            if (completeTarget) {
              completeSession(completeTarget.id, {
                onSuccess: () => setCompleteTarget(null),
              });
            }
          }}
        />
        <ConfirmDialog
          open={!!deleteTarget}
          onOpenChange={(v) => !v && setDeleteTarget(null)}
          title={
            deleteTarget
              ? `Delete ${deleteTarget.title}?`
              : "Delete this session?"
          }
          description="The session disappears for you and everyone invited. This can't be undone."
          variant="destructive"
          isPending={isDeleting}
          onConfirm={() => {
            if (deleteTarget) {
              deleteSession(deleteTarget.id, {
                onSuccess: () => setDeleteTarget(null),
              });
            }
          }}
        />
      </div>
    </TooltipProvider>
  );
}
