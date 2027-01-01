/**
 * Interest Group Circle List
 *
 * 📍 src/features/learning-circle/components/ig-circle-list.tsx
 *
 * All learning circles of one interest group. Search, status and group are
 * applied and paginated by the backend, with the same filters as the app.
 */

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useInterestGroupsList } from "@/features/profile";
import { SearchInput } from "@/features/search/components/SearchInput";
import { useDebounce } from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";
import { useCircles } from "../hooks";
import { CircleCard } from "./circle-card";
import { CreateCircleAction } from "./create-circle-action";

/** Multiples of the grid's three columns. */
const PAGE_SIZES = [9, 18, 36];

const STATUSES = [
  { value: "all", label: "All" },
  { value: "not_joined", label: "Not joined" },
  { value: "joined", label: "Joined" },
  { value: "pending", label: "Pending" },
] as const;

type StatusTab = (typeof STATUSES)[number]["value"];

/** How many of the group's circles are in one tab, whatever is searched for. */
function TabCount({
  igId,
  tab,
  inBrackets = false,
}: {
  igId: string;
  tab: StatusTab;
  inBrackets?: boolean;
}) {
  const { data } = useCircles("", 1, {
    status: tab === "all" ? undefined : tab,
    ig: igId,
    perPage: 1,
  });
  const count = data?.pagination.count.toLocaleString();
  return inBrackets && count !== undefined ? `(${count})` : count;
}

export function IgCircleList({ igId }: { igId: string }) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusTab, setStatusTab] = useState<StatusTab>("all");
  const status = statusTab === "all" ? undefined : statusTab;
  const search = useDebounce(searchQuery, 300).trim();

  const [perPage, setPerPage] = useState(PAGE_SIZES[0]);

  // The page belongs to one set of filters: any change starts again at page 1.
  const filterKey = JSON.stringify([igId, search, status, perPage]);
  const [paging, setPaging] = useState({ filterKey, page: 1 });
  const page = paging.filterKey === filterKey ? paging.page : 1;
  // Forget the old page, so returning to the earlier filters doesn't restore it.
  if (paging.filterKey !== filterKey) setPaging({ filterKey, page: 1 });

  const { data: igData } = useInterestGroupsList();
  const { data, isLoading, isError, error, isPlaceholderData, refetch } =
    useCircles(search, page, { status, ig: igId, perPage });

  const interestGroups = igData?.interestGroup ?? [];
  const group = interestGroups.find((item) => item.id === igId);
  const igName = group?.name;
  const circles = data?.circles ?? [];
  const pagination = data?.pagination;
  // Joining can empty the last page; the backend then answers with the new last.
  const currentPage = Math.min(page, pagination?.totalPages ?? page);
  const isFiltered = Boolean(search || status);

  return (
    <div className="w-full space-y-4">
      <BackLink href={`/dashboard/interest-groups/${igId}`}>
        {igName ?? "interest group"}
      </BackLink>

      <PageHeader
        title={
          <>
            {igName ?? "Learning"}{" "}
            <span className="text-brand-blue">circles</span>
          </>
        }
        description={
          <>
            <TabCount igId={igId} tab="all" /> circles in{" "}
            {igName ?? "this interest group"}
          </>
        }
        action={<CreateCircleAction defaultIgId={igId} />}
      />

      <Tabs
        value={statusTab}
        onValueChange={(value) => setStatusTab(value as StatusTab)}
        className="gap-4"
      >
        <TabsList
          aria-label="Filter by your status"
          className="justify-start overflow-x-auto"
        >
          {STATUSES.map((option) => (
            <TabsTrigger key={option.value} value={option.value}>
              {option.label}{" "}
              <TabCount igId={igId} tab={option.value} inBrackets />
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-full sm:max-w-sm">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search circles by name"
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
              className="max-w-full rounded-full data-[size=default]:h-10"
            >
              <SelectValue>
                {igName ? `Group: ${igName}` : "Interest group"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent
              side="bottom"
              align="start"
              avoidCollisions={false}
              className="max-h-80"
            >
              {interestGroups.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <TabsContent value={statusTab} className="space-y-4">
          {isLoading ? (
            <div
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              aria-busy="true"
            >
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
              className="rounded-2xl border border-border bg-card"
              title={
                isFiltered ? "No circles match" : "No circles in this group yet"
              }
              description={
                isFiltered
                  ? "Try a different name or filter."
                  : "Start the first one and invite three friends."
              }
              action={
                isFiltered ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchQuery("");
                      setStatusTab("all");
                    }}
                  >
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div
              className={cn(
                "grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-3",
                isPlaceholderData && "opacity-60",
              )}
            >
              {circles.map((circle) => (
                <CircleCard
                  key={circle.id}
                  circle={circle}
                  cluster={group?.category}
                  hideJoin={status === "joined"}
                  isSingleGroup
                />
              ))}
            </div>
          )}

          {!isError && pagination && pagination.count > PAGE_SIZES[0] && (
            <Pagination
              currentPage={currentPage}
              totalPages={pagination.totalPages}
              perPage={perPage}
              perPageOptions={PAGE_SIZES}
              onPerPageChange={setPerPage}
              totalCount={pagination.count}
              currentPageCount={circles.length}
              // Until the new results load, the totals belong to the previous query.
              disabled={isPlaceholderData}
              onPageChange={(next) => setPaging({ filterKey, page: next })}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
