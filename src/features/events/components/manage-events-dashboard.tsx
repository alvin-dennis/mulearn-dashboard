"use client";

import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StatPanel } from "@/components/ui/stat-panel";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUserInfo } from "@/features/auth/hooks";
import { ROLES } from "@/lib/auth/roles";
import { eventsApi } from "../api";
import {
  EVENT_SORT_DEFAULT,
  EVENT_SORT_OPTIONS,
  EVENT_STATUS_MAP,
  MANAGE_EVENT_STATUS_PILLS,
} from "../constants/events.constants";
import { usePendingCollaboratorInvites } from "../hooks";
import { eventKeys } from "../hooks/query-keys";
import type { EventListQueryParams, EventStatus } from "../types";
import { CollaboratorInvitesSheet } from "./collaborator-invites-sheet";
import { EventCreateWizard } from "./event-create-wizard";
import { EventsGrid, EventsGridSkeleton } from "./events-grid";
import { EventsPagination } from "./events-pagination";
import { ManageEventsTable } from "./manage-events-table";

type StatusFilter = EventStatus | "all";

const STATS: { status: StatusFilter; label: string; tab: string }[] = [
  { status: "all", label: "Total Events", tab: "All" },
  { status: "published", label: "Published", tab: "Published" },
  {
    status: "pending_approval",
    label: "Pending Approval",
    tab: "Pending approval",
  },
  { status: "draft", label: "Drafts", tab: "Drafts" },
];

// Two per row on phones, a fixed width above that.
const FILTER_CLASS =
  "w-auto min-w-0 rounded-full max-sm:flex-1 max-sm:basis-2/5 data-[size=default]:h-10 sm:w-40";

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
  const [perPage, setPerPage] = useState(12);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<string>(EVENT_SORT_DEFAULT);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [view, setView] = useState("posters");
  const [showWizard, setShowWizard] = useState(false);
  const [invitesOpen, setInvitesOpen] = useState(false);

  const { data: userInfo, isLoading: isUserInfoLoading } = useUserInfo();
  const viewerRoles = Array.isArray(userInfo?.roles)
    ? (userInfo.roles as string[])
    : [];
  const canAdminView = !isUserInfoLoading && viewerRoles.includes(ROLES.ADMIN);
  const isMentor = viewerRoles.includes(ROLES.MENTOR);
  const isCampusLead = [
    ROLES.CAMPUS_LEAD,
    ROLES.ZONAL_CAMPUS_LEAD,
    ROLES.DISTRICT_CAMPUS_LEAD,
  ].some((role) => viewerRoles.includes(role));

  // Mentors and campus leads also get the queue of events waiting for them.
  const statusOptions: { label: string; value: string }[] = [
    ...MANAGE_EVENT_STATUS_PILLS.filter(({ value }) => value !== "all"),
    ...(isMentor
      ? [{ label: "Pending my approval", value: "pending_mentor_approval" }]
      : []),
    ...(isCampusLead
      ? [{ label: "Pending campus approval", value: "pending_campus_approval" }]
      : []),
  ];

  const invites = usePendingCollaboratorInvites();

  useEffect(() => {
    const status = searchParams.get("status");
    if (status && Object.hasOwn(EVENT_STATUS_MAP, status)) {
      setStatusFilter(status as EventStatus);
      setPage(1);
    }
  }, [searchParams]);

  const counts = useQueries({
    queries: STATS.map(({ status }) =>
      makeEventQuery(canAdminView, {
        pageIndex: 1,
        perPage: 1,
        ...(status !== "all" && { status }),
      }),
    ),
  });
  const getCount = (index: number) =>
    counts[index].data?.pagination.count.toLocaleString();

  const { data, isLoading, isError, error, refetch } = useQuery(
    makeEventQuery(canAdminView, {
      pageIndex: page,
      search: search || undefined,
      status: statusFilter === "all" ? undefined : statusFilter,
      sortBy,
      perPage,
    }),
  );
  const events = data?.data ?? [];

  const filterByStatus = (status: string) => {
    setStatusFilter((status || "all") as StatusFilter);
    setPage(1);
  };

  const hasFilters = search !== "" || statusFilter !== "all";
  const hasNoEvents = !hasFilters && data?.pagination.count === 0;

  if (showWizard) {
    return (
      <EventCreateWizard
        onClose={() => {
          setShowWizard(false);
          queryClient.invalidateQueries({ queryKey: eventKeys.all });
        }}
      />
    );
  }

  const pagination = (
    <EventsPagination
      pagination={data?.pagination}
      currentPage={page}
      onPageChange={setPage}
      perPage={perPage}
      onPerPageChange={(value) => {
        setPerPage(value);
        setPage(1);
      }}
    />
  );

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={
          <>
            Edit <span className="text-brand-blue">Events</span>
          </>
        }
        description="Plan, publish and follow up"
        action={
          <div className="flex flex-wrap items-center gap-2">
            {invites.pendingCount > 0 && (
              <Button variant="outline" onClick={() => setInvitesOpen(true)}>
                Invites ({invites.pendingCount.toLocaleString()})
              </Button>
            )}
            <Button onClick={() => setShowWizard(true)}>Create Event</Button>
          </div>
        }
      />

      {!hasNoEvents && (
        <>
          <StatPanel
            label="Events by status"
            stats={STATS.map(({ label }, index) => ({
              label,
              value: counts[index].isLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                (getCount(index) ?? "-")
              ),
            }))}
          />

          <div className="space-y-3">
            <Tabs
              // No tab is lit for a status that only the dropdown has.
              value={statusFilter}
              onValueChange={filterByStatus}
            >
              <TabsList className="justify-start overflow-x-auto">
                {STATS.map(({ status, tab }, index) => (
                  <TabsTrigger key={status} value={status}>
                    {tab}
                    {getCount(index) !== undefined && ` (${getCount(index)})`}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <div className="flex flex-wrap items-center gap-2">
              <SearchBar
                onSearch={(value) => {
                  setSearch(value);
                  setPage(1);
                }}
                value={search}
                placeholder="Search events"
                size="md"
                showButton={false}
                className="w-full sm:max-w-sm"
              />
              <FilterSelect
                label="Filter by status"
                allLabel="Status: All"
                value={statusFilter === "all" ? "" : statusFilter}
                onChange={filterByStatus}
                options={statusOptions}
                className={FILTER_CLASS}
              />
              <Select
                value={sortBy}
                onValueChange={(value) => {
                  setSortBy(value);
                  setPage(1);
                }}
              >
                <SelectTrigger
                  className={FILTER_CLASS}
                  aria-label="Sort events"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={view} onValueChange={setView}>
                <SelectTrigger className={FILTER_CLASS} aria-label="View">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="posters">View: Posters</SelectItem>
                  <SelectItem value="table">View: Table</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </>
      )}

      {isLoading ? (
        <EventsGridSkeleton />
      ) : isError ? (
        <QueryErrorState
          title="We couldn't load events"
          error={error}
          onRetry={() => refetch()}
        />
      ) : view === "table" && events.length > 0 ? (
        <ManageEventsTable
          events={events}
          page={page}
          perPage={perPage}
          pagination={pagination}
        />
      ) : (
        <>
          <EventsGrid
            events={events}
            isManageView
            basePath="/dashboard/manage-events"
            onCreateEvent={() => setShowWizard(true)}
            onClearFilters={
              hasFilters
                ? () => {
                    setSearch("");
                    filterByStatus("all");
                  }
                : undefined
            }
          />
          {pagination}
        </>
      )}

      <CollaboratorInvitesSheet
        open={invitesOpen}
        onOpenChange={setInvitesOpen}
        invites={invites.pendingInvites}
        isLoading={invites.isLoading}
        isError={invites.isError}
        error={invites.error}
        onRetry={() => invites.refetch()}
        onOpenEvent={(eventId) => {
          setInvitesOpen(false);
          router.push(`/dashboard/manage-events/${eventId}`);
        }}
      />
    </div>
  );
}
