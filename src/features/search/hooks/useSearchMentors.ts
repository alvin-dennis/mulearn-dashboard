"use client";

import { searchMentors } from "../api";
import { searchKeys } from "./query-keys";
import { useInfiniteSearch } from "./useInfiniteSearch";
import { getUserKey } from "./useSearchUsers";

export function useSearchMentors(initialQuery = "") {
  return useInfiniteSearch({
    initialQuery,
    getQueryKey: searchKeys.mentors,
    fetchPage: async (request) => {
      const { data, pagination } = await searchMentors(request);
      return { data, total: pagination.count ?? data.length };
    },
    getItemKey: getUserKey,
  });
}
