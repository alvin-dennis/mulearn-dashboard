"use client";

import { useCallback, useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { useCampusScoreBoard } from "../hooks/use-campus-score";
import { LEADERBOARD_PER_PAGE } from "../hooks/use-leaderboard";
import { isNoDataForPeriod } from "../lib/campus-score-period";
import type { CampusScoreEntry } from "../schemas";
import type { LeaderboardEntry } from "../types";
import { KarmaBadge } from "@/features/shared";
import { LeaderboardCard } from "./leaderboard-card";
import { LeaderboardControls } from "./leaderboard-controls";
import { Podium } from "./podium";

const ALL = "ALL";
// shortcut: the API doesn't say when its records start, so offer three years;
// a year with no data shows an empty board. Extend when older data matters.
const YEARS_SHOWN = 3;
const MONTHS = Array.from({ length: 12 }, (_, i) =>
  new Date(2000, i, 1).toLocaleString("en", { month: "long" }),
);

const SCORE_COLUMNS = [
  { key: "lc_count", label: "Learning circles" },
  { key: "mument_count", label: "Muments" },
  { key: "ip_count", label: "Impact projects" },
  { key: "cvp_count", label: "Volunteer tasks" },
  { key: "karma_score", label: "From karma" },
  { key: "campus_points", label: "Campus points" },
] as const;

const TABLE_COLUMNS = [
  { column: "rank", Label: "Rank", isSortable: false },
  { column: "title", Label: "Campus", isSortable: false },
  ...SCORE_COLUMNS.map(({ key, label }) => ({
    column: key,
    Label: label,
    isSortable: false,
  })),
  { column: "total_score", Label: "Score", isSortable: false },
];

const FILTER_CLASS = "rounded-full px-4 data-[size=default]:h-10";
const NOOP = () => {};

/** A score row in the shape the shared podium and campus cell take. */
const toEntry = (row: CampusScoreEntry): LeaderboardEntry => ({
  id: row.id,
  rank: row.rank,
  name: row.title,
  detail: row.code ?? undefined,
  karma: row.total_score,
  link: `/dashboard/campus/${row.id}`,
});

export function CampusScoreView() {
  const [year, setYear] = useState(ALL);
  const [month, setMonth] = useState(ALL);
  const [search, setSearch] = useState("");
  const [pageIndex, setPageIndex] = useState(1);
  const thisYear = new Date().getFullYear();

  const query = useCampusScoreBoard({
    search,
    pageIndex,
    perPage: LEADERBOARD_PER_PAGE,
    year: year === ALL ? undefined : Number(year),
    month: year === ALL || month === ALL ? undefined : Number(month),
  });
  const noData = isNoDataForPeriod(query.error);
  const entries = noData ? [] : (query.data?.data ?? []);
  const pagination = query.data?.pagination;
  const error = noData ? null : query.error;
  const showPodium =
    !error && !search && pageIndex === 1 && entries.length >= 3;

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPageIndex(1);
  }, []);

  const renderCell = (column: string, row: Data) => {
    const entry = entries[Number(row.index)];
    if (!entry) return null;
    if (column === "rank") {
      return (
        <span className="font-semibold text-foreground tabular-nums">
          {entry.rank}
        </span>
      );
    }
    if (column === "title") {
      return <LeaderboardCard entry={toEntry(entry)} showAvatar={false} />;
    }
    if (column === "total_score") {
      return <KarmaBadge karma={entry.total_score} unit="score" />;
    }
    const score = SCORE_COLUMNS.find(({ key }) => key === column);
    if (!score) return null;
    return (
      <span className="tabular-nums">{entry[score.key].toLocaleString()}</span>
    );
  };

  return (
    <LeaderboardControls
      category="campus-score"
      search={
        <>
          <SearchBar
            onSearch={handleSearch}
            value={search}
            placeholder="Search by college name or code"
            size="md"
            showButton={false}
            className="basis-full sm:max-w-md sm:basis-auto"
          />
          <Select
            value={year}
            onValueChange={(value) => {
              setYear(value);
              setMonth(ALL);
              setPageIndex(1);
            }}
          >
            <SelectTrigger className={FILTER_CLASS} aria-label="Year">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All time</SelectItem>
              {Array.from({ length: YEARS_SHOWN }, (_, i) => thisYear - i).map(
                (y) => (
                  <SelectItem key={y} value={String(y)}>
                    {y}
                  </SelectItem>
                ),
              )}
            </SelectContent>
          </Select>
          {year !== ALL && (
            <Select
              value={month}
              onValueChange={(value) => {
                setMonth(value);
                setPageIndex(1);
              }}
            >
              <SelectTrigger className={FILTER_CLASS} aria-label="Month">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Whole year</SelectItem>
                {MONTHS.map((name, i) => (
                  <SelectItem key={name} value={String(i + 1)}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </>
      }
    >
      <p className="text-sm text-muted-foreground">
        Score = student karma ÷ 1000 × 0.60 + points for approved campus work.
      </p>

      {query.isLoading && <Skeleton className="h-56 w-full rounded-3xl" />}
      {/* The table still lists the top three: only it shows their breakdown. */}
      {showPodium && (
        <Podium
          entries={entries.map(toEntry)}
          showAvatar={false}
          unit="score"
        />
      )}

      {!query.isLoading && !error && entries.length === 0 ? (
        <StateDisplay
          variant="no-results"
          title={
            search && !noData ? "No college found" : "No scores for this period"
          }
          action={
            search && (
              <Button variant="outline" onClick={() => handleSearch("")}>
                Clear search
              </Button>
            )
          }
        />
      ) : (
        <Table
          rows={entries.map((entry, index) => ({ id: entry.id, index }))}
          isLoading={query.isLoading}
          error={error}
          onRetry={() => query.refetch()}
          page={pageIndex}
          perPage={LEADERBOARD_PER_PAGE}
          columnOrder={TABLE_COLUMNS}
          slNoCellClassName="hidden"
          customCellRender={renderCell}
        >
          <THead
            columnOrder={TABLE_COLUMNS}
            onIconClick={NOOP}
            action={false}
            slNoClassName="hidden"
          />
          {pagination && (
            <Pagination
              currentPage={pageIndex}
              totalPages={pagination.totalPages}
              perPage={LEADERBOARD_PER_PAGE}
              totalCount={pagination.count}
              disabled={query.isPlaceholderData}
              onPageChange={setPageIndex}
            />
          )}
        </Table>
      )}
    </LeaderboardControls>
  );
}
