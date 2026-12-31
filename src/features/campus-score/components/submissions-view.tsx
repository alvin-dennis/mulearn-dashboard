"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import { nextSortState } from "@/components/dashboard/table/sort-cycle";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { StateDisplay } from "@/components/ui/state-display";
import { useSubmissions } from "../hooks";
import { NOTE_STATUSES, STATUS_LABELS, TYPE_INFO } from "../lib/labels";
import {
  SUBMISSION_STATUSES,
  SUBMISSION_TYPES,
  type SubmissionStatus,
  type SubmissionType,
} from "../schemas";
import { FilterSelect } from "./filter-select";
import { Banner } from "./page-parts";
import { RankCard } from "./rank-card";
import { StatusBadge } from "./status-badge";
import { TypeTile } from "./type-tile";

const PER_PAGE = 10;
export const LEAD_BASE = "/dashboard/campus/score";

const COLUMNS = [
  {
    column: "title",
    Label: "Title",
    isSortable: false,
    // The raw title: Table turns text like "Tree planting 5" into a date.
    wrap: (_: string, id: string, row: Data) => {
      const type = row.submission_type as SubmissionType;
      return (
        <div className="flex min-w-0 items-center gap-3 text-left">
          <TypeTile type={type} />
          <div className="min-w-0">
            <Link
              href={`${LEAD_BASE}/${id}`}
              className="font-semibold text-foreground wrap-anywhere hover:underline"
            >
              {row.title}
            </Link>
            <p className="text-xs text-muted-foreground">
              {TYPE_INFO[type].label}
            </p>
            {row.review_note &&
              NOTE_STATUSES.includes(row.status as SubmissionStatus) && (
                <p className="line-clamp-2 max-w-md text-xs text-warning">
                  {row.review_note}
                </p>
              )}
          </div>
        </div>
      );
    },
  },
  {
    column: "status",
    Label: "Status",
    isSortable: false,
    wrap: (status: string) => (
      <StatusBadge status={status as SubmissionStatus} />
    ),
  },
  { column: "points", Label: "Points", isSortable: false },
  { column: "created_at", Label: "Created", isSortable: true },
  { column: "updated_at", Label: "Updated", isSortable: true },
];

export function SubmissionsView() {
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [page, setPage] = useState(1);

  const query = useSubmissions({
    submission_type: type,
    status,
    search,
    sortBy,
    pageIndex: page,
    perPage: PER_PAGE,
  });
  const rows = query.data?.data ?? [];
  const pagination = query.data?.pagination;
  const isFiltered = !!(type || status || search);

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);
  const filterBy = (apply: (value: string) => void) => (value: string) => {
    apply(value);
    setPage(1);
  };
  const clearFilters = () => {
    setType("");
    setStatus("");
    setSearch("");
    setPage(1);
  };

  const newButton = (
    <Button asChild>
      <Link href={`${LEAD_BASE}/new`}>
        <Plus className="size-4" /> New submission
      </Link>
    </Button>
  );

  return (
    <div className="space-y-6">
      <Banner
        title="Campus Score"
        description="Record the work your campus has done and earn points for it."
        action={newButton}
        hasArt
      />
      <RankCard />

      <section className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <h2 className="font-display text-xl font-bold lg:mr-auto">
            Your submissions
          </h2>
          <SearchBar
            onSearch={handleSearch}
            value={search}
            placeholder="Search by title"
            size="sm"
            showButton={false}
            className="lg:max-w-xs"
          />
          <div className="grid grid-cols-2 gap-3 sm:flex">
            <FilterSelect
              label="Type"
              allLabel="All types"
              value={type}
              onChange={filterBy(setType)}
              options={SUBMISSION_TYPES.map((value) => ({
                value,
                label: TYPE_INFO[value].label,
              }))}
            />
            <FilterSelect
              label="Status"
              allLabel="All statuses"
              value={status}
              onChange={filterBy(setStatus)}
              options={SUBMISSION_STATUSES.map((value) => ({
                value,
                label: STATUS_LABELS[value],
              }))}
            />
          </div>
        </div>

        {query.isError ? (
          <QueryErrorState
            title="Couldn't load your submissions"
            error={query.error}
            onRetry={() => query.refetch()}
          />
        ) : pagination?.count === 0 ? (
          isFiltered ? (
            <StateDisplay
              variant="no-results"
              size="sm"
              action={
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <StateDisplay
              variant="no-tasks"
              title="No submissions yet"
              description="Start with a learning circle, a Mument, an impact project or a volunteer task."
              action={newButton}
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
      </section>
    </div>
  );
}
