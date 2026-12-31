"use client";

import { searchUsers } from "../api";
import type { UserSearchResult } from "../schemas";
import { searchKeys } from "./query-keys";
import { useInfiniteSearch } from "./useInfiniteSearch";

export const getUserKey = (user: UserSearchResult) => user.muid;

export function useSearchUsers(initialQuery = "") {
  return useInfiniteSearch({
    initialQuery,
    getQueryKey: searchKeys.users,
    fetchPage: async (request) => {
      const { data, pagination } = await searchUsers(request);
      return { data, total: pagination.count ?? data.length };
    },
    getItemKey: getUserKey,
  });
}
