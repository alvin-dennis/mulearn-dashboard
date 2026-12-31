"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import { nextSortState } from "@/components/dashboard/table/sort-cycle";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { StateDisplay } from "@/components/ui/state-display";
import { useReviews } from "../hooks";
import { formatAgo, formatDateTime } from "../lib/format";
import { STATUS_LABELS, TYPE_INFO } from "../lib/labels";
import {
  SUBMISSION_STATUSES,
  SUBMISSION_TYPES,
  type SubmissionStatus,
  type SubmissionType,
} from "../schemas";
import { FilterSelect } from "./filter-select";
import { useIgOptions } from "./form-fields";
import { FilterChips, MoreFilters } from "./review-filters";
import { REVIEW_BASE, ReviewHeader } from "./review-nav";
import { StatusBadge } from "./status-badge";
import { TypeTile } from "./type-tile";

const PER_PAGE = 10;
const NO_FILTERS = {
  status: "",
  submission_type: "",
  ig_id: "",
  date_from: "",
  date_to: "",
  search: "",
};

const COLUMNS = [
  {
    column: "title",
    Label: "Title",
    isSortable: false,
    // The raw title: Table turns text like "Tree planting 5" into a date.
    wrap: (_: string, id: string, row: Data) => {
      const type = row.type as SubmissionType;
      return (
        <div className="flex min-w-0 items-center gap-3 text-left">
          <TypeTile type={type} />
          <div className="min-w-0">
            <Link
              href={`${REVIEW_BASE}/${id}`}
              className="font-semibold text-foreground wrap-anywhere hover:underline"
            >
              {row.title}
            </Link>
            <p className="text-xs text-muted-foreground">
              {TYPE_INFO[type].label}
            </p>
          </div>
        </div>
      );
    },
  },
  {
    column: "campus",
    Label: "Campus",
    isSortable: false,
    wrap: (_: string, _id: string, row: Data) => (
      <div className="flex flex-wrap items-center gap-1.5 max-sm:justify-end">
        <span>{row.campus}</span>
        {!row.can_review && <Badge variant="outline">Your campus</Badge>}
      </div>
    ),
  },
  {
    column: "status",
    Label: "Status",
    isSortable: false,
    wrap: (status: string) => (
      <StatusBadge status={status as SubmissionStatus} />
    ),
  },
  { column: "lead", Label: "Submitted by", isSortable: false },
  {
    column: "submitted_at",
    Label: "Submitted",
    isSortable: true,
    wrap: (_: string, _id: string, row: Data) => (
      <div className="whitespace-nowrap">
        <p>{formatAgo(row.submitted_at as string | null)}</p>
        <p className="text-xs text-muted-foreground">
          {formatDateTime(row.submitted_at as string | null)}
        </p>
      </div>
    ),
  },
];

export function ReviewListView({ isAdmin }: { isAdmin: boolean }) {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sortBy, setSortBy] = useState("");
  const [page, setPage] = useState(1);
  const igs = useIgOptions();

  const setFilter = (key: keyof typeof filters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };
  const handleSearch = useCallback((search: string) => {
    setFilters((current) => ({ ...current, search }));
    setPage(1);
  }, []);

  const query = useReviews({
    ...filters,
    sortBy,
    pageIndex: page,
    perPage: PER_PAGE,
  });
  const pagination = query.data?.pagination;
  const isFiltered = Object.values(filters).some(Boolean);
  const moreFilters = {
    values: {
      ig_id: filters.ig_id,
      date_from: filters.date_from,
      date_to: filters.date_to,
    },
    igs,
    onChange: setFilter,
  };

  const rows = (query.data?.data ?? []).map((item) => ({
    id: item.id,
    title: item.title,
    campus: item.campus.title,
    type: item.submission_type,
    status: item.status,
    can_review: item.can_review,
    lead: item.created_by?.full_name ?? "—",
    submitted_at: item.submitted_at,
  }));

  return (
    <div className="space-y-6">
      <ReviewHeader isAdmin={isAdmin} />

      <div className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchBar
            onSearch={handleSearch}
            value={filters.search}
            placeholder="Search by title or campus"
            size="sm"
            showButton={false}
            className="lg:max-w-xs"
          />
          <div className="grid grid-cols-2 gap-3 sm:flex">
            <FilterSelect
              label="Status"
              allLabel="Needs review"
              value={filters.status}
              onChange={(value) => setFilter("status", value)}
              // Reviewers never see drafts; the API refuses that status.
              options={SUBMISSION_STATUSES.filter((s) => s !== "DRAFT").map(
                (value) => ({ value, label: STATUS_LABELS[value] }),
              )}
            />
            <FilterSelect
              label="Type"
              allLabel="All types"
              value={filters.submission_type}
              onChange={(value) => setFilter("submission_type", value)}
              options={SUBMISSION_TYPES.map((value) => ({
                value,
                label: TYPE_INFO[value].label,
              }))}
            />
          </div>
          <MoreFilters {...moreFilters} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FilterChips {...moreFilters} />
          {!sortBy && (
            <p className="text-sm text-muted-foreground">
              Longest waiting first
            </p>
          )}
        </div>
      </div>

      {query.isError ? (
        <QueryErrorState
          title="Couldn't load the submissions"
          error={query.error}
          onRetry={() => query.refetch()}
        />
      ) : pagination?.count === 0 ? (
        isFiltered ? (
          <StateDisplay
            variant="no-results"
            size="sm"
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setFilters(NO_FILTERS);
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <StateDisplay
            variant="no-tasks"
            title="Nothing to review"
            description="Submissions waiting for a decision show up here, longest waiting first."
          />
        )
      ) : (
        <Table
          rows={rows}
          isLoading={query.isLoading}
          page={page}
          perPage={PER_PAGE}
          columnOrder={COLUMNS}
        >
          <THead
            columnOrder={COLUMNS}
            sort={sortBy}
            onIconClick={(column) => {
              setSortBy((current) => nextSortState(current, column));
              setPage(1);
            }}
            action={false}
          />
          {pagination && (
            <Pagination
              currentPage={page}
              totalPages={pagination.totalPages}
              perPage={PER_PAGE}
              totalCount={pagination.count}
              disabled={query.isPlaceholderData}
              onPageChange={setPage}
            />
          )}
        </Table>
      )}
    </div>
  );
}
