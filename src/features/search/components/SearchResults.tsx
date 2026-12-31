"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import type { useInfiniteSearch } from "../hooks/useInfiniteSearch";

const GRID_CLASS = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

/** Placeholders in the shape of the result cards. */
export function SearchCardsSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className={GRID_CLASS} aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: placeholders have no identity
          key={index}
          className="space-y-3 rounded-2xl border border-border bg-card p-4"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="size-20 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-full max-w-32" />
              <Skeleton className="h-3 w-full max-w-28" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          </div>
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-6 w-28 rounded-full" />
          <Skeleton className="h-8 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

interface SearchResultsProps<T> {
  /** What useSearchUsers, useSearchMentors or useSearchCampuses returns. */
  search: ReturnType<typeof useInfiniteSearch<T>>;
  /** Unique across the results. */
  getKey: (item: T) => string;
  renderCard: (item: T) => ReactNode;
  /** Plural, such as "learners". */
  noun: string;
  empty: { title: string; description: string };
  /** Clears whatever hides the results. Leave out when nothing is set. */
  onClear?: () => void;
  clearLabel?: string;
}

/** The cards of one search tab. More load as people scroll down. */
export function SearchResults<T>({
  search,
  getKey,
  renderCard,
  noun,
  empty,
  onClear,
  clearLabel = "Clear search",
}: SearchResultsProps<T>) {
  const { items, total, isLoading, error, hasNextPage, isFetchingNextPage } =
    search;
  const loadMoreRef = useInfiniteScroll({
    onLoadMore: search.fetchNextPage,
    // After an error, wait for Retry instead of asking again and again. The
    // skeletons replace the end marker, so start watching again after them.
    hasMore: hasNextPage && !error && !isLoading,
    isLoading: isFetchingNextPage,
  });

  if (isLoading) return <SearchCardsSkeleton />;
  if (error && items.length === 0) {
    return (
      <QueryErrorState
        title={`The ${noun} didn't load`}
        error={error}
        onRetry={() => search.refetch()}
      />
    );
  }
  if (items.length === 0) {
    return (
      <StateDisplay
        variant="no-results"
        title={empty.title}
        description={empty.description}
        action={
          onClear && (
            <Button type="button" variant="outline" onClick={onClear}>
              {clearLabel}
            </Button>
          )
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {total.toLocaleString()} {noun}
      </p>
      <ul className={GRID_CLASS}>
        {items.map((item) => (
          <li key={getKey(item)}>{renderCard(item)}</li>
        ))}
      </ul>
      {isFetchingNextPage ? (
        <SearchCardsSkeleton count={4} />
      ) : error ? (
        <QueryErrorState
          title={`More ${noun} didn't load`}
          error={error}
          onRetry={() => search.fetchNextPage()}
        />
      ) : null}
      {hasNextPage && !error && <div ref={loadMoreRef} className="h-10" />}
    </div>
  );
}
