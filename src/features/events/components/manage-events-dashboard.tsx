"use client";

import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/api/client";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserInfo } from "@/features/auth/hooks";
import { ROLES } from "@/lib/auth/roles";
import { eventsApi } from "../api";
import {
  EVENT_SORT_DEFAULT,
  EVENT_SORT_OPTIONS,
  MANAGE_EVENT_STATUS_PILLS,
} from "../constants/events.constants";
import { usePendingCollaboratorInvites } from "../hooks";
import { eventKeys } from "../hooks/query-keys";
import type { EventListQueryParams, EventStatus } from "../types";
import { CollaboratorInvitesSheet } from "./collaborator-invites-sheet";
import { EventCreateWizard } from "./event-create-wizard";
import { EventsGrid } from "./events-grid";
import { EventsPagination } from "./events-pagination";

function makeEventQuery(isAdmin: boolean, params: EventListQueryParams) {
  return {
    queryKey: isAdmin
      ? eventKeys.adminList(params as Record<string, unknown>)
      : eventKeys.manageList(params),
    queryFn: () =>
      isAdmin ? eventsApi.adminList(params) : eventsApi.manageList(params),
  };
}

export default function ManageEventsDashboard() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<string>(EVENT_SORT_DEFAULT);
  const [statusFilter, setStatusFilter] = useState<EventStatus | "all">("all");
  const [showWizard, setShowWizard] = useState(false);
  const [invitesOpen, setInvitesOpen] = useState(false);

  const { data: userInfo, isLoading: isUserInfoLoading } = useUserInfo();

  const canAdminView =
    !isUserInfoLoading &&
    Boolean(
      Array.isArray(userInfo?.roles) && userInfo.roles.includes(ROLES.ADMIN),
    );

  const viewerRoles = Array.isArray(userInfo?.roles)
    ? (userInfo.roles as string[])
    : [];
  const isMentor = viewerRoles.includes(ROLES.MENTOR);
  const isCampusLead = [
    ROLES.CAMPUS_LEAD,
    ROLES.ZONAL_CAMPUS_LEAD,
    ROLES.DISTRICT_CAMPUS_LEAD,
  ].some((role) => viewerRoles.includes(role));

  // Base status pills + role-gated approval-queue pills (EV-B). Mentors get
  // their mentor-approval queue; campus leads get the campus-approval queue.
  const statusPills: Array<{ label: string; value: EventStatus | "all" }> = [
    ...MANAGE_EVENT_STATUS_PILLS,
    ...(isMentor
      ? [
          {
            label: "Pending my approval",
            value: "pending_mentor_approval" as const,
          },
        ]
      : []),
    ...(isCampusLead
      ? [
          {
            label: "Pending campus approval",
            value: "pending_campus_approval" as const,
          },
        ]
      : []),
  ];

  const {
    pendingInvites,
    pendingCount: pendingInviteCount,
    isLoading: isInvitesLoading,
    isError: isInvitesError,
  } = usePendingCollaboratorInvites();

  useEffect(() => {
    const statusFromUrl = searchParams.get("status");
    if (!statusFromUrl) return;

    if (
      statusFromUrl === "draft" ||
      statusFromUrl === "pending_campus_approval" ||
      statusFromUrl === "pending_approval" ||
      statusFromUrl === "pending_mentor_approval" ||
      statusFromUrl === "published" ||
      statusFromUrl === "ongoing" ||
      statusFromUrl === "completed" ||
      statusFromUrl === "cancelled"
    ) {
      setStatusFilter(statusFromUrl);
      setPage(1);
    }
  }, [searchParams]);

  const listParams: EventListQueryParams = {
    pageIndex: page,
    search: search || undefined,
    status: statusFilter === "all" ? undefined : statusFilter,
    sortBy,
    perPage: 12,
  };

  const statsQueries = useQueries({
    queries: [
      makeEventQuery(canAdminView, { pageIndex: 1, perPage: 1 }),
      makeEventQuery(canAdminView, {
        pageIndex: 1,
        perPage: 1,
        status: "published",
      }),
      makeEventQuery(canAdminView, {
        pageIndex: 1,
        perPage: 1,
        status: "pending_approval",
      }),
      makeEventQuery(canAdminView, {
        pageIndex: 1,
        perPage: 1,
        status: "draft",
      }),
      makeEventQuery(canAdminView, {
        pageIndex: 1,
        perPage: 1,
        status: "completed",
      }),
    ],
  });

  const statsLoading = statsQueries.some((query) => query.isLoading);
  const totalCount = statsQueries[0].data?.pagination.count ?? 0;
  const publishedCount = statsQueries[1].data?.pagination.count ?? 0;
  const pendingApprovalCount = statsQueries[2].data?.pagination.count ?? 0;
  const draftCount = statsQueries[3].data?.pagination.count ?? 0;

  const { data, isLoading, isError, error } = useQuery(
    makeEventQuery(canAdminView, listParams),
  );

  const events = data?.data ?? [];

  const is403 = error instanceof ApiError && error.status === 403;

  const handleCreateEvent = useCallback(() => setShowWizard(true), []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit Events"
        action={
          <div className="flex flex-wrap items-center gap-2">
            {pendingInviteCount > 0 ? (
              <Button variant="outline" onClick={() => setInvitesOpen(true)}>
                Invites ({pendingInviteCount})
              </Button>
            ) : null}
            <Button onClick={() => setShowWizard(true)}>
              <Plus className="size-4" />
              Create Event
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {statsLoading ? (
          <>
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("all");
                setPage(1);
              }}
              className="rounded-2xl border border-border bg-card p-5 text-left transition-colors hover:bg-muted/50"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Total Events
              </p>
              <p className="mt-1 text-3xl font-bold text-foreground">
                {totalCount}
              </p>
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("published");
                setPage(1);
              }}
              className="rounded-2xl border border-border bg-card p-5 text-left transition-colors hover:bg-muted/50"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Published
              </p>
              <p className="mt-1 text-3xl font-bold text-foreground">
                {publishedCount}
              </p>
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("pending_approval");
                setPage(1);
              }}
              className="rounded-2xl border border-border bg-card p-5 text-left transition-colors hover:bg-muted/50"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Pending Approval
              </p>
              <p className="mt-1 text-3xl font-bold text-foreground">
                {pendingApprovalCount}
              </p>
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("draft");
                setPage(1);
              }}
              className="rounded-2xl border border-border bg-card p-5 text-left transition-colors hover:bg-muted/50"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Drafts
              </p>
              <p className="mt-1 text-3xl font-bold text-foreground">
                {draftCount}
              </p>
            </button>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="w-full sm:max-w-sm">
          <SearchBar
            onSearch={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search events"
            size="md"
            showButton={false}
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value as EventStatus | "all");
            setPage(1);
          }}
        >
          <SelectTrigger
            className="min-w-0 flex-1 rounded-full data-[size=default]:h-10 sm:w-56 sm:flex-none"
            aria-label="Filter by status"
          >
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            {statusPills.map((pill) => (
              <SelectItem key={pill.value} value={pill.value}>
                {pill.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={sortBy}
          onValueChange={(value) => {
            setSortBy(value);
            setPage(1);
          }}
        >
          <SelectTrigger
            className="min-w-0 flex-1 rounded-full data-[size=default]:h-10 sm:w-44 sm:flex-none"
            aria-label="Sort events"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {EVENT_SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      ) : isError ? (
        <p className="text-sm text-destructive">
          {is403
            ? "You don't have permission to manage events"
            : process.env.NODE_ENV === "development" && error instanceof Error
              ? error.message
              : "Failed to load events"}
        </p>
      ) : (
        <div>
          <EventsGrid
            events={events}
            isManageView
            onCreateEvent={handleCreateEvent}
            basePath="/dashboard/manage-events"
            emptyTitle={
              totalCount === 0 ? "No events yet" : "No matching events"
            }
            emptyDescription={
              totalCount === 0
                ? canAdminView
                  ? "No events found. If you expected to see events created by other admins, ensure you have been added as a co-owner or contact a platform admin."
                  : "Create your first event to get your dashboard rolling."
                : "No events match the current filters. Try selecting a different status or adjusting your search."
            }
          />
          <EventsPagination
            pagination={data?.pagination}
            currentPage={page}
            onPageChange={setPage}
            currentCount={events.length}
          />
        </div>
      )}

      <EventCreateWizard
        open={showWizard}
        onClose={() => {
          setShowWizard(false);
          queryClient.invalidateQueries({ queryKey: eventKeys.all });
        }}
      />

      <CollaboratorInvitesSheet
        open={invitesOpen}
        onOpenChange={setInvitesOpen}
        invites={pendingInvites}
        isLoading={isInvitesLoading}
        isError={isInvitesError}
        onOpenEvent={(eventId) => {
          setInvitesOpen(false);
          router.push(`/dashboard/manage-events/${eventId}`);
        }}
      />
    </div>
  );
}
