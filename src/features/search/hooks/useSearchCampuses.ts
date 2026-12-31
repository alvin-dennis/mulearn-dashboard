"use client";

import { useState } from "react";
import { searchCampuses } from "../api";
import type { CampusSearchItem, CampusSortBy, SearchType } from "../schemas";
import { searchKeys } from "./query-keys";
import { useInfiniteSearch } from "./useInfiniteSearch";

export interface CampusSearchFilters {
  zoneId?: string;
  stateId?: string;
  countryId?: string;
  affiliationId?: string;
  sortBy?: CampusSortBy;
}

const getCampusKey = (campus: CampusSearchItem) => campus.id;

export function useSearchCampuses(
  initialQuery = "",
  initialSearchType?: SearchType,
  initialFilters: CampusSearchFilters = {},
) {
  const [searchType, setSearchType] = useState(initialSearchType);
  const [filters, setFilters] = useState(initialFilters);

  const search = useInfiniteSearch({
    initialQuery,
    getQueryKey: (query) => searchKeys.campuses(query, searchType, filters),
    fetchPage: (request) =>
      searchCampuses({ ...request, ...filters, searchType }),
    getItemKey: getCampusKey,
  });

  return { ...search, searchType, setSearchType, filters, setFilters };
}
