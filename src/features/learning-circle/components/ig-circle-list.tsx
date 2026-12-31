/**
 * Interest Group Circle List
 *
 * 📍 src/features/learning-circle/components/ig-circle-list.tsx
 *
 * All learning circles of one interest group. Search, status and group are
 * applied and paginated by the backend, with the same filters as the app.
 */

"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { StateDisplay } from "@/components/ui/state-display";
import { useInterestGroupsList } from "@/features/profile";
import { useDebounce } from "@/hooks/use-debounce";
import { useCircles } from "../hooks";
import { CircleCard } from "./circle-card";

/** Page size `useCircles` requests. */
const CIRCLES_PER_PAGE = 12;

const STATUSES = [
  { value: undefined, label: "All" },
  { value: "not_joined", label: "Not joined" },
  { value: "joined", label: "Joined" },
  { value: "pending", label: "Pending" },
] as const;

type CircleStatus = (typeof STATUSES)[number]["value"];

export function IgCircleList({ igId }: { igId: string }) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [status, setStatus] = useState<CircleStatus>();
  const search = useDebounce(searchQuery, 300).trim();

  // The page belongs to one set of filters: any change starts again at page 1.
  const filterKey = JSON.stringify([igId, search, status]);
  const [paging, setPaging] = useState({ filterKey, page: 1 });
  const page = paging.filterKey === filterKey ? paging.page : 1;
  // Forget the old page, so returning to the earlier filters doesn't restore it.
  if (paging.filterKey !== filterKey) setPaging({ filterKey, page: 1 });

  const { data: igData } = useInterestGroupsList();
  const { data, isLoading, isError, error, isPlaceholderData, refetch } =
    useCircles(search, page, { status, ig: igId });

  const interestGroups = igData?.interestGroup ?? [];
  const group = interestGroups.find((item) => item.id === igId);
  const igName = group?.name;
  const circles = data?.circles ?? [];
  const pagination = data?.pagination;
  // Joining can empty the last page; the backend then answers with the new last.
  const currentPage = Math.min(page, pagination?.totalPages ?? page);
  const isFiltered = Boolean(search || status);

  return (
    <div className="w-full space-y-6">
      <BackLink href={`/dashboard/interest-groups/${igId}`}>
        {igName ?? "interest group"}
      </BackLink>

      <PageHeader
        title={
          <>
            Learning <span className="text-brand-blue">Circles</span>
          </>
        }
        description={
          igName ? `Circles in ${igName}` : "Circles in this interest group"
        }
      />

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Search circles"
              placeholder="Search circles by name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 rounded-full pl-9"
            />
          </div>
          <Select
            value={igId}
            onValueChange={(id) =>
              router.replace(
                `/dashboard/interest-groups/${id}/learning-circles`,
              )
            }
          >
            <SelectTrigger
              aria-label="Interest group"
              className="w-60 max-w-full rounded-full data-[size=default]:h-10"
            >
              <SelectValue>{igName ?? "Interest group"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {interestGroups.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((option) => (
            <Button
              key={option.label}
              size="sm"
              variant={status === option.value ? "default" : "outline"}
              aria-pressed={status === option.value}
              onClick={() => setStatus(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
      ) : circles.length === 0 ? (
        <StateDisplay
          variant="no-results"
          size="sm"
          title={isFiltered ? "No matching circles" : "No learning circles yet"}
          description={
            isFiltered
              ? "Try a different name or filter."
              : "This interest group doesn't have any circles yet."
          }
          action={
            isFiltered ? (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setStatus(undefined);
                }}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div
          className={`grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${isPlaceholderData ? "opacity-60" : ""}`}
        >
          {circles.map((circle) => (
            <CircleCard
              key={circle.id}
              circle={circle}
              cluster={group?.category}
              hideJoin={status === "joined"}
            />
          ))}
        </div>
      )}

      {!isError && pagination && pagination.totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={pagination.totalPages}
          perPage={CIRCLES_PER_PAGE}
          totalCount={pagination.count}
          currentPageCount={circles.length}
          // Until the new results load, the totals belong to the previous query.
          disabled={isPlaceholderData}
          onPageChange={(next) => setPaging({ filterKey, page: next })}
        />
      )}
    </div>
  );
}
