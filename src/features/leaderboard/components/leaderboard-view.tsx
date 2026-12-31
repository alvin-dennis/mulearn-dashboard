"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { useUserProfile } from "@/features/auth/hooks/use-session";
import { LEADERBOARD_PER_PAGE, useLeaderboard } from "../hooks/use-leaderboard";
import type { KarmaCategory, LeaderboardEntry, TimeFrame } from "../types";
import { KarmaBadge } from "@/features/shared";
import { LeaderboardCard } from "./leaderboard-card";
import { LeaderboardControls } from "./leaderboard-controls";
import { Podium } from "./podium";

interface LeaderboardViewProps {
  category: KarmaCategory;
  timeframe: TimeFrame;
}

const NOOP = () => {};

export function LeaderboardView({ category, timeframe }: LeaderboardViewProps) {
  const [search, setSearch] = useState("");
  // Changing the key empties the search box, which keeps its own text.
  const [searchKey, setSearchKey] = useState(0);
  const [pageIndex, setPageIndex] = useState(1);
  const {
    data: result,
    isLoading,
    error,
    refetch,
  } = useLeaderboard(category, timeframe, search, pageIndex);
  const { data: viewer } = useUserProfile();
  const entries = result?.entries ?? [];
  const pagination = result?.pagination;

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPageIndex(1);
  }, []);

  const clearSearch = () => {
    handleSearch("");
    setSearchKey((key) => key + 1);
  };

  // Podium only on the unfiltered first page; elsewhere every row is a list row.
  const showPodium = !search && pageIndex === 1 && entries.length >= 3;
  const listed = showPodium ? entries.slice(3) : entries;

  // Your own row stays below the page when you're further down. The profile's
  // rank is the all-time one, so this is only right on the overall board.
  const ownEntry: LeaderboardEntry | undefined =
    category === "students" &&
    timeframe === "overall" &&
    !search &&
    entries.length > 0 &&
    viewer?.rank &&
    !entries.some((entry) => entry.id === viewer.muid)
      ? {
          id: viewer.muid,
          rank: viewer.rank,
          name: viewer.full_name,
          detail: viewer.muid,
          profile_pic: viewer.profile_pic ?? undefined,
          karma: viewer.karma ?? 0,
          link: "/dashboard/profile",
        }
      : undefined;

  const tableEntries = ownEntry ? [...listed, ownEntry] : listed;
  const rows: Data[] = tableEntries.map((entry, index) => ({
    id: entry.id,
    index,
  }));
  const columns = [
    { column: "rank", Label: "Rank", isSortable: false, width: "sm:w-40" },
    {
      column: "name",
      Label: category === "campus" ? "Campus" : "Learner",
      isSortable: false,
    },
    { column: "karma", Label: "Karma", isSortable: false, width: "sm:w-48" },
  ];

  const renderCell = (column: string, row: Data) => {
    const entry = tableEntries[Number(row.index)];
    if (!entry) return null;
    if (column === "rank") {
      const rank = entry.rank.toLocaleString();
      return category === "students" && entry.id === viewer?.muid ? (
        <Badge>You · {rank}</Badge>
      ) : (
        <span className="font-semibold text-foreground tabular-nums">
          {rank}
        </span>
      );
    }
    if (column === "name") {
      return (
        <LeaderboardCard entry={entry} showAvatar={category === "students"} />
      );
    }
    return <KarmaBadge karma={entry.karma} />;
  };

  const isEmpty = !isLoading && !error && entries.length === 0;

  return (
    <LeaderboardControls
      category={category}
      timeframe={timeframe}
      search={
        <SearchBar
          key={searchKey}
          onSearch={handleSearch}
          placeholder={
            category === "campus"
              ? "Search by college name or code"
              : "Search by name or muid"
          }
          size="md"
          showButton={false}
          className="basis-full sm:max-w-md sm:basis-auto"
        />
      }
    >
      {isLoading && <Skeleton className="h-56 w-full rounded-3xl" />}
      {showPodium && (
        <Podium entries={entries} showAvatar={category === "students"} />
      )}

      {isEmpty ? (
        search ? (
          <StateDisplay
            variant="no-results"
            title="No results found"
            description={`Nothing on this board matches "${search}".`}
            action={
              <Button variant="outline" size="sm" onClick={clearSearch}>
                Clear search
              </Button>
            }
          />
        ) : timeframe === "monthly" ? (
          <StateDisplay
            variant="no-results"
            title="No karma earned this month yet"
            description="Be the first on the board."
            action={
              <Button asChild>
                <Link
                  href={`/dashboard/leaderboard?category=${category}&timeframe=overall`}
                >
                  Show overall
                </Link>
              </Button>
            }
          />
        ) : (
          <StateDisplay
            variant="no-results"
            title="No leaderboard data available"
            description="The board fills up as people earn karma."
            action={
              <Button asChild>
                <Link href="/dashboard/mujourney">Earn karma on µJourney</Link>
              </Button>
            }
          />
        )
      ) : (
        // With only three people, the podium already shows everyone.
        (isLoading || !!error || rows.length > 0) && (
          <Table
            rows={rows}
            isLoading={isLoading}
            error={error}
            onRetry={() => refetch()}
            page={pageIndex}
            perPage={LEADERBOARD_PER_PAGE}
            columnOrder={columns}
            slNoCellClassName="hidden"
            customCellRender={renderCell}
          >
            <THead
              columnOrder={columns}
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
                onPageChange={setPageIndex}
              />
            )}
          </Table>
        )
      )}
    </LeaderboardControls>
  );
}
