"use client";

import { type QueryKey, useInfiniteQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useDebounce } from "@/hooks/use-debounce";

const PER_PAGE = 30;

interface InfiniteSearchOptions<T> {
  initialQuery: string;
  getQueryKey: (search: string) => QueryKey;
  fetchPage: (request: {
    search: string;
    pageIndex: number;
    perPage: number;
  }) => Promise<{ data: T[]; total: number }>;
  getItemKey: (item: T) => string;
}

/** A search box and its results, which load more as people scroll. */
export function useInfiniteSearch<T>({
  initialQuery,
  getQueryKey,
  fetchPage,
  getItemKey,
}: InfiniteSearchOptions<T>) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const search = useDebounce(searchQuery, 800);

  const query = useInfiniteQuery({
    queryKey: getQueryKey(search),
    queryFn: ({ pageParam }) =>
      fetchPage({ search, pageIndex: pageParam, perPage: PER_PAGE }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) =>
      pages.length * PER_PAGE < lastPage.total ? pages.length + 1 : undefined,
    staleTime: 5 * 60 * 1000,
  });

  // People tied on karma can come back on two pages, so keep each one once.
  const items = useMemo(() => {
    const all = query.data?.pages.flatMap((page) => page.data) ?? [];
    return [...new Map(all.map((item) => [getItemKey(item), item])).values()];
  }, [query.data, getItemKey]);

  return {
    searchQuery,
    setSearchQuery,
    items,
    total: query.data?.pages.at(-1)?.total ?? 0,
    // Typed text that hasn't been sent yet counts as loading too.
    isLoading: query.isPending || searchQuery !== search,
    error: query.error,
    refetch: query.refetch,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
  };
}
