"use client";

import { AlertTriangle, CheckCircle2, Search, XCircle } from "lucide-react";
import { useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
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
  formatReviewMonth,
  type TAdminMonthlyReview,
  TeamBadge,
  TeamFilterSelect,
  type TTeamRef,
  type TTimesheet,
  useManageMonthlyReviews,
  useManageTimesheets,
} from "@/features/intern";
import { useDebounce } from "@/hooks/use-debounce";
import { formatShortDate } from "@/lib/datetime";
import { MissingReports } from "./components/missing-reports";
import { ReviewDetailDialog } from "./components/review-detail-dialog";

type TTypeFilter = "DAILY" | "MONTHLY" | "MISSING";

const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  value: String(i + 1),
  label: new Date(2000, i, 1).toLocaleDateString(undefined, { month: "long" }),
}));

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = [CURRENT_YEAR, CURRENT_YEAR - 1, CURRENT_YEAR - 2].map(
  String,
);

const statusColorClass: Record<string, string> = {
  ALL: "",
  PENDING: "text-warning",
  APPROVED: "text-success",
  REJECTED: "text-destructive",
};

function InternCell({ name, muid }: { name: string; muid?: string }) {
  return (
    <div className="flex flex-col">
      <span className="font-semibold text-foreground text-sm">
        {name || "Unknown"}
      </span>
      <span className="text-xs text-muted-foreground font-medium leading-none mt-1">
        {muid || ""}
      </span>
    </div>
  );
}

function ReviewStatusBadge({ status }: { status: string }) {
  switch (status) {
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
}

export function TimesheetsPageClient() {
  const [searchText, setSearchText] = useState("");
  const debouncedSearch = useDebounce(searchText.trim(), 400);
  const [typeFilter, setTypeFilter] = useState<TTypeFilter>("DAILY");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [yearFilter, setYearFilter] = useState("ALL");
  const [monthFilter, setMonthFilter] = useState("ALL");
  const [muidFilter, setMuidFilter] = useState("");
  const debouncedMuid = useDebounce(muidFilter.trim(), 400);
  const [teamFilter, setTeamFilter] = useState("ALL");
  const [includeFormer, setIncludeFormer] = useState(false);
  const [page, setPage] = useState(1);
  const perPage = 10;

  const [selectedTimesheet, setSelectedTimesheet] = useState<TTimesheet | null>(
    null,
  );
  const [selectedMonthlyReview, setSelectedMonthlyReview] =
    useState<TAdminMonthlyReview | null>(null);

  const [sortBy, setSortBy] = useState<string | undefined>(undefined);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | undefined>(
    undefined,
  );

  const isDaily = typeFilter === "DAILY";
  const isMonthly = typeFilter === "MONTHLY";
  const sharedFilters = {
    muid: debouncedMuid || undefined,
    team_id: teamFilter === "ALL" ? undefined : teamFilter,
    include_former: includeFormer || undefined,
  };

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

  const timesheetsQuery = useManageTimesheets(
    {
      page,
      perPage,
      search: debouncedSearch || undefined,
      ...sharedFilters,
      sortBy,
      sortOrder,
    },
    isDaily,
  );

  const monthlyQuery = useManageMonthlyReviews(
    {
      page,
      perPage,
      search: debouncedSearch || undefined,
      status: statusFilter === "ALL" ? undefined : statusFilter,
      year: yearFilter === "ALL" ? undefined : Number(yearFilter),
      month: monthFilter === "ALL" ? undefined : Number(monthFilter),
      ...sharedFilters,
      sortBy,
      sortOrder,
    },
    isMonthly,
  );

  const listQuery = isDaily ? timesheetsQuery : monthlyQuery;
  const listData = listQuery.data;

  const totalPages = listData?.pagination?.totalPages ?? 1;
  const totalCount = listData?.pagination?.count ?? 0;
  const rows = (listData?.data ?? []) as unknown as Data[];

  // Only columns the server can sort by are sortable.
  const dailyColumns = [
    {
      column: "user_name",
      Label: "Intern Name",
      isSortable: false,
      wrap: (data: string, _id: string, row: Data) => (
        <InternCell
          name={String(data || "")}
          muid={(row as unknown as TTimesheet).muid}
        />
      ),
    },
    {
      column: "entry_date",
      Label: "Log Date",
      isSortable: true,
      wrap: (data: string) => (
        <span className="text-xs font-bold text-foreground">
          {formatDateOnly(data)}
        </span>
      ),
    },
    {
      column: "hours",
      Label: "Hours",
      isSortable: false,
      wrap: (data: string) => (
        <span className="text-xs font-bold text-foreground">{data} hrs</span>
      ),
    },
    {
      column: "description",
      Label: "Description",
      isSortable: false,
      wrap: (data: string) => (
        <p
          className="text-xs text-muted-foreground max-w-xs truncate"
          title={data}
        >
          {data}
        </p>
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
      column: "review_note",
      Label: "Review Note",
      isSortable: false,
      wrap: (data: string) =>
        data ? (
          <Badge
            variant="outline"
            className="gap-1.5 text-success border-success/30"
          >
            <CheckCircle2 className="w-3 h-3" /> Noted
          </Badge>
        ) : (
          <span className="text-xs text-muted-foreground">-</span>
        ),
    },
  ];

  const monthlyColumns = [
    {
      column: "user_name",
      Label: "Intern Name",
      isSortable: false,
      wrap: (data: string, _id: string, row: Data) => (
        <InternCell
          name={String(data || "")}
          muid={(row as unknown as TAdminMonthlyReview).muid}
        />
      ),
    },
    {
      column: "month",
      Label: "Month",
      isSortable: true,
      wrap: (_data: string, _id: string, row: Data) => (
        <span className="text-xs font-bold text-foreground">
          {formatReviewMonth(row as unknown as TAdminMonthlyReview)}
        </span>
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
      column: "leave_days",
      Label: "Leave Days",
      isSortable: false,
      wrap: (data: string) => (
        <span className="text-xs font-bold text-foreground">{data ?? 0}</span>
      ),
    },
    {
      column: "task_remarks",
      Label: "Rating",
      isSortable: false,
      wrap: (_data: string, _id: string, row: Data) => {
        const rating = (row as unknown as TAdminMonthlyReview).task_remarks
          ?.rating;
        return (
          <span className="text-xs font-bold text-foreground">
            {rating ? `${rating} / 5` : "-"}
          </span>
        );
      },
    },
    {
      column: "created_at",
      Label: "Submitted",
      isSortable: true,
      wrap: (data: string) => (
        <span className="text-xs font-bold text-foreground">
          {formatShortDate(data)}
        </span>
      ),
    },
    {
      column: "status",
      Label: "Status",
      isSortable: true,
      wrap: (data: string) => <ReviewStatusBadge status={data} />,
    },
  ];

  const columnOrder = isDaily ? dailyColumns : monthlyColumns;

  const switchType = (type: TTypeFilter) => {
    setTypeFilter(type);
    setPage(1);
    setSortBy(undefined);
    setSortOrder(undefined);
  };

  const resetPage = () => setPage(1);

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-col gap-4">
        <PageHeader
          title="Timesheets & Reviews"
          description="Read interns' daily timesheets and review their month."
        />

        {/* Switcher */}
        <div className="flex flex-wrap items-center gap-1 p-1 w-fit h-auto sm:h-12 shrink-0">
          <Button
            type="button"
            size="default"
            variant={isDaily ? "default" : "outline"}
            onClick={() => switchType("DAILY")}
            className="gap-1.5 text-xs px-3 sm:px-4"
          >
            Daily Logs
          </Button>
          <Button
            type="button"
            size="default"
            variant={isMonthly ? "default" : "outline"}
            onClick={() => switchType("MONTHLY")}
            className="gap-1.5 text-xs px-3 sm:px-4"
          >
            Monthly Reviews
          </Button>
          <Button
            type="button"
            size="default"
            variant={typeFilter === "MISSING" ? "default" : "outline"}
            onClick={() => switchType("MISSING")}
            className="gap-1.5 text-xs px-3 sm:px-4"
          >
            Missing
          </Button>
        </div>
      </div>

      {typeFilter === "MISSING" ? (
        <MissingReports />
      ) : (
        <>
          <div className="flex flex-col lg:flex-row lg:items-end gap-4">
            <div className="flex-1 max-w-xl">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                <Input
                  placeholder={
                    isDaily
                      ? "Search by name or muid"
                      : "Search by name, muid or team"
                  }
                  value={searchText}
                  onChange={(e) => {
                    setSearchText(e.target.value);
                    resetPage();
                  }}
                  className="pl-12 h-12 bg-card/40 border-border/40 font-bold focus:ring-primary/20 w-full text-sm rounded-md"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Input
                placeholder="Exact muid"
                value={muidFilter}
                onChange={(e) => {
                  setMuidFilter(e.target.value);
                  resetPage();
                }}
                className="w-full sm:w-44 h-12 bg-card/40 border-border/40 font-bold text-xs rounded-md"
              />
              <TeamFilterSelect
                value={teamFilter}
                onChange={(v) => {
                  setTeamFilter(v);
                  resetPage();
                }}
              />
              <div className="flex items-center gap-2">
                <Checkbox
                  id="include-former"
                  checked={includeFormer}
                  onCheckedChange={(v) => {
                    setIncludeFormer(v === true);
                    resetPage();
                  }}
                />
                <Label
                  htmlFor="include-former"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Include former
                </Label>
              </div>
            </div>

            {isMonthly && (
              <div className="flex flex-wrap gap-3">
                <Select
                  value={yearFilter}
                  onValueChange={(v) => {
                    setYearFilter(v);
                    resetPage();
                  }}
                >
                  <SelectTrigger className="w-full sm:w-28 h-12 bg-card/40 border-border/40 font-medium text-xs rounded-md">
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    className="bg-card font-bold"
                  >
                    <SelectItem value="ALL" className="text-xs">
                      All Years
                    </SelectItem>
                    {YEAR_OPTIONS.map((y) => (
                      <SelectItem key={y} value={y} className="text-xs">
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={monthFilter}
                  onValueChange={(v) => {
                    setMonthFilter(v);
                    resetPage();
                  }}
                >
                  <SelectTrigger className="w-full sm:w-36 h-12 bg-card/40 border-border/40 font-medium text-xs rounded-md">
                    <SelectValue placeholder="Month" />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    className="bg-card font-bold"
                  >
                    <SelectItem value="ALL" className="text-xs">
                      All Months
                    </SelectItem>
                    {MONTH_OPTIONS.map((m) => (
                      <SelectItem
                        key={m.value}
                        value={m.value}
                        className="text-xs"
                      >
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={statusFilter}
                  onValueChange={(v) => {
                    setStatusFilter(v);
                    resetPage();
                  }}
                >
                  <SelectTrigger
                    className={`w-full sm:w-40 h-12 bg-card/40 border-border/40 font-medium text-xs rounded-md ${statusColorClass[statusFilter] ?? ""}`}
                  >
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    className="bg-card font-bold"
                  >
                    <SelectItem value="ALL" className="text-xs">
                      All Statuses
                    </SelectItem>
                    <SelectItem
                      value="PENDING"
                      className="text-xs text-warning"
                    >
                      Pending
                    </SelectItem>
                    <SelectItem
                      value="APPROVED"
                      className="text-xs text-success"
                    >
                      Approved
                    </SelectItem>
                    <SelectItem
                      value="REJECTED"
                      className="text-xs text-destructive"
                    >
                      Rejected
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <Table
            rows={rows}
            isLoading={listQuery.isLoading}
            error={listQuery.error}
            onRetry={() => listQuery.refetch()}
            emptyMessage={
              isDaily
                ? "No timesheets match these filters."
                : "No monthly reviews match these filters."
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
                  if (isDaily) {
                    setSelectedTimesheet(row as unknown as TTimesheet);
                  } else {
                    setSelectedMonthlyReview(
                      row as unknown as TAdminMonthlyReview,
                    );
                  }
                }}
                className="font-semibold text-xs"
              >
                {!isDaily && row.status === "PENDING" ? "Evaluate" : "View"}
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
            />
          </Table>
        </>
      )}

      <ReviewDetailDialog
        selectedTimesheet={selectedTimesheet}
        selectedMonthlyReview={selectedMonthlyReview}
        onClose={() => {
          setSelectedTimesheet(null);
          setSelectedMonthlyReview(null);
        }}
      />
    </div>
  );
}
