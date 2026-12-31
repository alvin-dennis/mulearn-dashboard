/**
 * Circle List Component
 *
 * 📍 src/features/learning-circle/components/circle-list.tsx
 *
 * Grid of learning circles with search and an "all / mine" filter.
 */

"use client";

import { ArrowRight, Mail, Search } from "lucide-react";
import Link from "next/link";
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
import { useActiveInvites, useCircles, useUserCircles } from "../hooks";
import { CircleCard } from "./circle-card";

export function CircleList() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlFilter = searchParams.get("filter") || "all";
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState(urlFilter);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchQuery, 300);
  const isJoinedView = statusFilter === "joined";

  useEffect(() => {
    const f = searchParams.get("filter") || "all";
    if (f !== statusFilter) {
      setStatusFilter(f);
    }
  }, [searchParams, statusFilter]);

  const { activeInvitesCount } = useActiveInvites();
  const userCirclesQuery = useUserCircles();
  const circlesQuery = useCircles(debouncedSearch, page);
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
      {activeInvitesCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
              <Mail className="size-5" />
            </div>
            <p className="text-sm font-semibold text-foreground">
              You have {activeInvitesCount} circle{" "}
              {activeInvitesCount === 1 ? "invite" : "invites"} to answer
            </p>
          </div>
          <Button size="sm" asChild>
            <Link href="/dashboard/learning-circle/invites">
              View invites
              <ArrowRight />
            </Link>
          </Button>
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search circles by name, topic or organization"
            placeholder="Search by name, topic or organization"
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
          <SelectContent>
            <SelectItem value="all">All circles</SelectItem>
            <SelectItem value="joined">My circles</SelectItem>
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
              ? "No matching circles"
              : isJoinedView
                ? "You haven't joined a circle yet"
                : "No learning circles yet"
          }
          description={
            searchQuery
              ? "Try a different name, topic or organization."
              : isJoinedView
                ? "Join a circle and it will show up here."
                : "Create the first one and start learning with peers."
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
      {!isJoinedView && pagination && pagination.totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={pagination.totalPages}
          perPage={12}
          totalCount={pagination.count}
          currentPageCount={circles.length}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
