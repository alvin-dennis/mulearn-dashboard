"use client";

import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Crown,
  Download,
  Eye,
  ListTodo,
  PauseCircle,
  Pencil,
  Plus,
  Search,
  Shield,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import Pagination from "@/components/dashboard/table/pagination";
import Table, { type Data } from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SectionErrorFallback } from "@/components/ui/errors/SectionErrorFallback";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TManageInternItem, TTeamRef } from "@/features/intern";
import {
  formatDateOnly,
  InternDetailDialog,
  InternsStats,
  OnboardDialog,
  ReasonDialog,
  ReassignDialog,
  TeamBadge,
  TeamFilterSelect,
  UpdateDialog,
  useAppraisalOverdueCount,
  useDeactivateIntern,
  useExportInterns,
  useIsAppraiser,
  useIsInternAdmin,
  useManageInternsList,
  useUpdateIntern,
} from "@/features/intern";

const getStatusBadge = (status: string) => {
  switch (status) {
    case "ACTIVE":
      return (
        <Badge
          variant="outline"
          className="gap-1.5 text-success border-success/30"
        >
          <CheckCircle2 className="w-3 h-3" /> Active
        </Badge>
      );
    case "AT_RISK":
      return (
        <Badge
          variant="outline"
          className="gap-1.5 text-warning border-warning/30"
        >
          <AlertTriangle className="w-3 h-3" /> At Risk
        </Badge>
      );
    case "ON_LEAVE":
      return (
        <Badge
          variant="outline"
          className="gap-1.5 text-brand-blue border-brand-blue/30"
        >
          <PauseCircle className="w-3 h-3" /> On Leave
        </Badge>
      );
    case "INACTIVE":
      return (
        <Badge
          variant="outline"
          className="gap-1.5 text-muted-foreground border-border"
        >
          <Shield className="w-3 h-3" /> Inactive
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

export function ManageInternsPageClient() {
  const isAdmin = useIsInternAdmin();
  const isAppraiser = useIsAppraiser();
  const canSeeAppraisals = isAdmin || isAppraiser;
  const { data: appraisalCounts } = useAppraisalOverdueCount(canSeeAppraisals);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [teamFilter, setTeamFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<string | undefined>(undefined);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | undefined>(
    undefined,
  );

  // Dialog & Modal states (interns are keyed by user id)
  const [isOnboardOpen, setIsOnboardOpen] = useState(false);
  const [updateIntern, setUpdateIntern] = useState<TManageInternItem | null>(
    null,
  );
  const [deactivateIntern, setDeactivateIntern] =
    useState<TManageInternItem | null>(null);
  const [activateIntern, setActivateIntern] =
    useState<TManageInternItem | null>(null);
  const [detailUserId, setDetailUserId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [reassignOpen, setReassignOpen] = useState(false);

  const filters = {
    status: statusFilter === "all" ? undefined : statusFilter,
    team_id: teamFilter === "ALL" ? undefined : teamFilter,
  };

  // Queries & Mutations
  const {
    data: listData,
    isLoading: isListLoading,
    error: listError,
    refetch: refetchList,
  } = useManageInternsList({
    page,
    perPage,
    search: searchText || undefined,
    ...filters,
    sortBy,
    sortOrder,
  });

  const toggleSelected = useCallback(
    (userId: string) =>
      setSelected((prev) => {
        const next = new Set(prev);
        if (next.has(userId)) next.delete(userId);
        else next.add(userId);
        return next;
      }),
    [],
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

  const deactivateMutation = useDeactivateIntern();
  const activateMutation = useUpdateIntern(activateIntern?.user || "");
  const { mutateAsync: exportCsv, isPending: isExporting } = useExportInterns();

  const rows = useMemo(() => {
    let data = listData?.data ?? [];
    // Role has no server filter; filters the current page only.
    if (roleFilter !== "all") {
      data = data.filter(
        (item) => (item.is_lead ? "INTERN_LEAD" : "INTERN") === roleFilter,
      );
    }
    return data as unknown as Data[];
  }, [listData, roleFilter]);

  const totalPages = listData?.pagination?.totalPages ?? 1;
  const totalCount = listData?.pagination?.count ?? 0;

  const isClientFiltered = roleFilter !== "all";
  const displayedTotalCount = isClientFiltered ? rows.length : totalCount;
  const displayedTotalPages = isClientFiltered
    ? Math.ceil(rows.length / perPage) || 1
    : totalPages;

  const tableColumns = useMemo(() => {
    return [
      ...(isAdmin
        ? [
            {
              column: "select",
              Label: "",
              isSortable: false,
              wrap: (_data: string, _id: string, row: Data) => (
                <Checkbox
                  aria-label={`Select ${row.full_name}`}
                  checked={selected.has(String(row.user))}
                  onCheckedChange={() => toggleSelected(String(row.user))}
                />
              ),
            },
          ]
        : []),
      {
        column: "full_name",
        Label: "Intern Name",
        isSortable: true,
        wrap: (data: string, _id: string, row: Data) => (
          <div className="flex flex-col text-left">
            <span className="font-semibold text-foreground text-sm">
              {data}
            </span>
            <span className="text-xs text-muted-foreground font-medium leading-none mt-1">
              {row.muid as string}
            </span>
          </div>
        ),
      },
      {
        column: "team",
        Label: "Team",
        isSortable: false,
        wrap: (_data: string, _id: string, row: Data) => (
          <TeamBadge team={row.team as unknown as TTeamRef | null} />
        ),
      },
      {
        column: "is_lead",
        Label: "Role",
        isSortable: false,
        wrap: (_data: string, _id: string, row: Data) =>
          row.is_lead ? (
            <Badge
              variant="outline"
              className="gap-1 font-semibold text-warning border-warning/30 bg-warning/5"
            >
              <Crown className="w-3 h-3" />
              Intern Lead
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="font-semibold text-muted-foreground border-border"
            >
              Intern
            </Badge>
          ),
      },
      {
        column: "status",
        Label: "Status",
        isSortable: true,
        wrap: (data: string, _id: string, row: Data) => (
          <span title={row.status_reason ? String(row.status_reason) : ""}>
            {getStatusBadge(data)}
          </span>
        ),
      },
      {
        column: "join_date",
        Label: "Tenure",
        isSortable: false,
        wrap: (_data: string, _id: string, row: Data) => (
          <div className="flex flex-col text-xs font-semibold text-foreground">
            <span>
              {row.join_date ? formatDateOnly(String(row.join_date)) : "—"} –{" "}
              {row.end_date ? formatDateOnly(String(row.end_date)) : "—"}
            </span>
            {row.days_left !== null && row.days_left !== undefined && (
              <span className="text-xs text-muted-foreground">
                {String(row.days_left)} days left
              </span>
            )}
          </div>
        ),
      },
    ];
  }, [isAdmin, selected, toggleSelected]);

  return (
    <div className="space-y-4 w-full">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground md:text-3xl">
            Manage Interns
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Onboard interns, update their details and follow their work.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            size="lg"
            onClick={() => setIsOnboardOpen(true)}
            variant="default"
            className="gap-2 text-xs shadow-lg"
          >
            <Plus className="w-4 h-4" />
            Onboard Intern
          </Button>
          <Link href="/dashboard/management/manage-interns/timesheets">
            <Button
              size="lg"
              variant="default"
              className="gap-2 text-xs shadow-lg"
            >
              <CheckCircle2 className="w-4 h-4" />
              Timesheets
            </Button>
          </Link>
          <Link href="/dashboard/management/manage-interns/leave-reviews">
            <Button
              size="lg"
              variant="default"
              className="gap-2 text-xs shadow-lg"
            >
              <Calendar className="w-4 h-4" />
              Leaves
            </Button>
          </Link>
          <Link href="/dashboard/management/manage-interns/tasks">
            <Button
              size="lg"
              variant="default"
              className="gap-2 text-xs shadow-lg"
            >
              <ListTodo className="w-4 h-4" />
              Tasks
            </Button>
          </Link>
          {canSeeAppraisals && (
            <Link href="/dashboard/management/manage-interns/appraisal">
              <Button
                size="lg"
                variant="default"
                className="gap-2 text-xs shadow-lg"
              >
                <ClipboardCheck className="w-4 h-4" />
                Appraisal
                {!!appraisalCounts?.overdue && (
                  <Badge variant="destructive">
                    {appraisalCounts.overdue} overdue
                  </Badge>
                )}
              </Button>
            </Link>
          )}
          <Link href="/dashboard/management/manage-interns/teams">
            <Button
              size="lg"
              variant="default"
              className="gap-2 text-xs shadow-lg"
            >
              <Users className="w-4 h-4" />
              Teams
            </Button>
          </Link>
        </div>
      </div>

      {/* Overview Stats */}
      <ErrorBoundary FallbackComponent={SectionErrorFallback}>
        <InternsStats />
      </ErrorBoundary>

      {/* Interns Data Table Section */}
      <ErrorBoundary FallbackComponent={SectionErrorFallback}>
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">Intern Directory</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Manage profiles and track progress
              </p>
            </div>
          </div>

          <TableTop
            onSearchText={(text) => {
              setSearchText(text);
              setPage(1);
            }}
            searchPlaceholder="Search interns"
            filters={
              <>
                <Select
                  value={statusFilter}
                  onValueChange={(val) => {
                    setStatusFilter(val);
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
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="AT_RISK">At Risk</SelectItem>
                    <SelectItem value="ON_LEAVE">On Leave</SelectItem>
                    <SelectItem value="INACTIVE">Inactive</SelectItem>
                  </SelectContent>
                </Select>

                <TeamFilterSelect
                  value={teamFilter}
                  onChange={(v) => {
                    setTeamFilter(v);
                    setPage(1);
                  }}
                  className="rounded-full sm:w-[160px]"
                />

                <Select
                  value={roleFilter}
                  onValueChange={(val) => {
                    setRoleFilter(val);
                    setPage(1);
                  }}
                >
                  <SelectTrigger
                    aria-label="Role"
                    className="rounded-full sm:w-[140px]"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectItem value="all">All roles</SelectItem>
                    <SelectItem value="INTERN">Intern</SelectItem>
                    <SelectItem value="INTERN_LEAD">Intern Lead</SelectItem>
                  </SelectContent>
                </Select>
              </>
            }
            action={
              isAdmin &&
              selected.size > 0 && (
                <Button variant="outline" onClick={() => setReassignOpen(true)}>
                  Reassign ({selected.size})
                </Button>
              )
            }
            onCsvDownload={async () => {
              try {
                await exportCsv(filters);
              } catch {
                // The mutation shows its own error toast.
              }
            }}
            isCsvDownloading={isExporting}
          />

          <Table
            rows={rows}
            isLoading={isListLoading}
            error={listError}
            onRetry={() => refetchList()}
            emptyMessage={
              isClientFiltered
                ? "No interns with this role on this page."
                : searchText || statusFilter !== "all" || teamFilter !== "ALL"
                  ? "No interns match these filters."
                  : "No interns yet. Onboard one to get started."
            }
            page={page}
            perPage={perPage}
            columnOrder={tableColumns}
            id={["user"]}
            slNoCellClassName="font-semibold text-muted-foreground/40 w-16"
            customActionRender={(row) => {
              const intern = row as unknown as TManageInternItem;
              // INACTIVE = still a member, marked inactive (reactivate via status).
              const isInactive = intern.status === "INACTIVE";
              return (
                <div className="flex items-center gap-1.5 justify-center">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => setDetailUserId(String(intern.user))}
                    title="View Intern"
                  >
                    <Eye className="size-4" />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => setUpdateIntern(intern)}
                    title="Edit Intern"
                  >
                    <Pencil className="size-4" />
                  </Button>
                  {isInactive && (
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => setActivateIntern(intern)}
                      className="text-success hover:bg-success/10 hover:text-success"
                      title="Set Active"
                    >
                      <CheckCircle2 className="size-4 text-success" />
                    </Button>
                  )}
                  <Button
                    size="icon-sm"
                    variant="plain-destructive"
                    onClick={() => setDeactivateIntern(intern)}
                    title="Remove from program"
                  >
                    <Shield className="size-4 text-destructive" />
                  </Button>
                </div>
              );
            }}
          >
            <THead
              columnOrder={tableColumns}
              onIconClick={handleSort}
              action
              sort={sortBy && `${sortOrder === "desc" ? "-" : ""}${sortBy}`}
            />
            <Pagination
              currentPage={page}
              totalPages={displayedTotalPages}
              perPage={perPage}
              totalCount={displayedTotalCount}
              onPageChange={setPage}
              onPerPageChange={(size) => {
                setPerPage(size);
                setPage(1);
              }}
            />
          </Table>
        </div>
      </ErrorBoundary>

      {/* Onboard Intern Dialog */}
      <OnboardDialog open={isOnboardOpen} onOpenChange={setIsOnboardOpen} />

      <UpdateDialog
        open={updateIntern !== null}
        onOpenChange={(open) => {
          if (!open) setUpdateIntern(null);
        }}
        intern={updateIntern}
      />

      <InternDetailDialog
        userId={detailUserId}
        onClose={() => setDetailUserId(null)}
      />

      <ReassignDialog
        userIds={[...selected]}
        open={reassignOpen}
        onOpenChange={setReassignOpen}
        onDone={() => {
          setReassignOpen(false);
          setSelected(new Set());
        }}
      />

      {/* Remove from program (DELETE): ends membership + intern roles */}
      <ReasonDialog
        open={deactivateIntern !== null}
        onOpenChange={(open) => {
          if (!open) setDeactivateIntern(null);
        }}
        title={`Remove ${deactivateIntern?.full_name ?? "this intern"} from the program?`}
        description="Their membership ends and both intern roles are removed. Onboard them again to bring them back."
        confirmLabel="Remove"
        destructive
        isPending={deactivateMutation.isPending}
        onConfirm={(reason) => {
          if (!deactivateIntern) return;
          deactivateMutation.mutate(
            { userId: deactivateIntern.user, reason },
            { onSuccess: () => setDeactivateIntern(null) },
          );
        }}
      />

      <ReasonDialog
        open={activateIntern !== null}
        onOpenChange={(open) => {
          if (!open) setActivateIntern(null);
        }}
        title={`Set ${activateIntern?.full_name ?? "this intern"} back to active?`}
        description="They count as an active intern again."
        confirmLabel="Set active"
        isPending={activateMutation.isPending}
        onConfirm={(reason) => {
          activateMutation.mutate(
            { status: "ACTIVE", reason },
            { onSuccess: () => setActivateIntern(null) },
          );
        }}
      />
    </div>
  );
}
