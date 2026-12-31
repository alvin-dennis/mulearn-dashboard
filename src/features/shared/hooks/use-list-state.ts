"use client";

import { useState } from "react";

/** Sorts students by rank, which is their place by karma. */
export const RANK_SORT = "-karma";

/** Page, size, search and sort of one server-paged list. */
export function useListState(defaultSort = "") {
  const [page, setPage] = useState(1);
  const [perPage, setPerPageRaw] = useState(10);
  const [search, setSearchRaw] = useState("");
  /** "column" for ascending, "-column" for descending, "" for the API's order. */
  const [sort, setSortRaw] = useState(defaultSort);

  return {
    page,
    perPage,
    search,
    sort,
    setPage,
    setPerPage: (value: number) => {
      setPage(1);
      setPerPageRaw(value);
    },
    setSearch: (value: string) => {
      setPage(1);
      setSearchRaw(value);
    },
    /** An empty value goes back to the default. */
    setSort: (value: string) => {
      setPage(1);
      setSortRaw(value || defaultSort);
    },
    toggleSort: (column: string) => {
      setPage(1);
      setSortRaw((previous) => (previous === column ? `-${column}` : column));
    },
  };
}

export type ListState = ReturnType<typeof useListState>;
