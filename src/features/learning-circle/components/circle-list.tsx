/**
 * Circle List Component
 *
 * 📍 src/features/learning-circle/components/circle-list.tsx
 *
 * Grid of learning circles with search and an "all / mine" filter.
 */

"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QueryErrorState } from "@/components/ui/query-error-state";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { useInterestGroupsList } from "@/features/profile";
import { useDebounce } from "@/hooks/use-debounce";
import { useCircles, useUserCircles } from "../hooks";
import { CircleCard } from "./circle-card";

/** Multiples of the grid's three columns. */
const PAGE_SIZES = [12, 24, 48];

export function CircleList() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlFilter = searchParams.get("filter") || "all";
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState(urlFilter);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(PAGE_SIZES[0]);
  const debouncedSearch = useDebounce(searchQuery, 300);
  const isJoinedView = statusFilter === "joined";

  useEffect(() => {
    const f = searchParams.get("filter") || "all";
    if (f !== statusFilter) {
      setStatusFilter(f);
    }
  }, [searchParams, statusFilter]);

  const userCirclesQuery = useUserCircles();
  const circlesQuery = useCircles(debouncedSearch, page, { perPage });
  const userCircles = userCirclesQuery.data;
  const data = circlesQuery.data;
  const { isLoading, isError, error, refetch } = isJoinedView
    ? userCirclesQuery
    : circlesQuery;

  const { data: igData } = useInterestGroupsList();
  const clusterByIg = useMemo(
    () => new Map(igData?.interestGroup.map((ig) => [ig.name, ig.category])),
    [igData],
  );

  const circles = useMemo(() => data?.circles ?? [], [data]);
  const pagination = data?.pagination;

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleFilterChange = (value: string) => {
    setStatusFilter(value);
    setPage(1);

    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete("filter");
    } else {
      params.set("filter", value);
    }
    const queryStr = params.toString();
    router.replace(queryStr ? `${pathname}?${queryStr}` : pathname, {
      scroll: false,
    });
  };

  const filteredJoinedCircles = useMemo(() => {
    if (!userCircles) return [];
    if (!debouncedSearch.trim()) return userCircles;

    const query = debouncedSearch.toLowerCase();
    return userCircles.filter(
      (circle) =>
        circle.title.toLowerCase().includes(query) ||
        circle.ig.toLowerCase().includes(query) ||
        circle.org?.toLowerCase().includes(query),
    );
  }, [userCircles, debouncedSearch]);

  const filteredCircles = isJoinedView ? filteredJoinedCircles : circles;

  return (
    <div className="space-y-6">
      {/* Search & Filter */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search circles by name, topic, or organization"
            placeholder="Search circles by name, topic, or organization"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="h-10 rounded-full pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={handleFilterChange}>
          <SelectTrigger
            aria-label="Filter circles"
            className="w-40 rounded-full data-[size=default]:h-10"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent
            position="popper"
            side="bottom"
            avoidCollisions={false}
          >
            <SelectItem value="all">All Circles</SelectItem>
            <SelectItem value="joined">My Circles</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {["a", "b", "c", "d", "e", "f"].map((key) => (
            <Skeleton key={key} className="h-52 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <QueryErrorState
          title="Couldn't load circles"
          error={error}
          onRetry={() => refetch()}
        />
      ) : filteredCircles.length === 0 ? (
        <StateDisplay
          variant="no-results"
          title={
            searchQuery
              ? "No circles match"
              : isJoinedView
                ? "You haven't joined a circle yet"
                : "No learning circles yet"
          }
          description={
            searchQuery
              ? "Try another name, topic or organization."
              : isJoinedView
                ? "Pick one from all circles or start your own."
                : "Create the first one and start learning with peers."
          }
          action={
            searchQuery ? (
              <Button variant="outline" onClick={() => handleSearchChange("")}>
                Clear search
              </Button>
            ) : isJoinedView ? (
              <Button onClick={() => handleFilterChange("all")}>
                All Circles
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCircles.map((circle) => (
            <CircleCard
              key={circle.id}
              circle={circle}
              cluster={clusterByIg.get(circle.ig)}
              hideJoin={isJoinedView}
            />
          ))}
        </div>
      )}

      {/* Pagination — server-paginated "All Circles" view only; "My Circles" is a
          single unpaginated fetch of the user's own circles. */}
      {!isJoinedView && pagination && pagination.count > PAGE_SIZES[0] && (
        <Pagination
          currentPage={page}
          totalPages={pagination.totalPages}
          perPage={perPage}
          perPageOptions={PAGE_SIZES}
          onPerPageChange={(size) => {
            setPerPage(size);
            setPage(1);
          }}
          totalCount={pagination.count}
          currentPageCount={circles.length}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
