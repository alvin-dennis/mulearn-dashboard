"use client";

import { useSearchParams } from "next/navigation";
import { useSearchCampuses } from "../hooks";
import type { CampusSortBy, SearchType } from "../schemas";
import { CampusFilters } from "./CampusFilters";
import { CampusSearchCard } from "./CampusSearchCard";
import { SearchHeader, useSearchAddress } from "./SearchHeader";
import { SearchInput } from "./SearchInput";
import { SearchResults } from "./SearchResults";

export function CampusesSearchClient() {
  const params = useSearchParams();
  const search = useSearchCampuses(
    params.get("q") ?? "",
    (params.get("type") as SearchType | null) ?? undefined,
    {
      countryId: params.get("countryId") ?? undefined,
      stateId: params.get("stateId") ?? undefined,
      zoneId: params.get("zoneId") ?? undefined,
      affiliationId: params.get("affiliationId") ?? undefined,
      sortBy: (params.get("sortBy") as CampusSortBy | null) ?? undefined,
    },
  );
  const { searchQuery, setSearchQuery, searchType, filters } = search;
  useSearchAddress({ q: searchQuery, type: searchType, ...filters });

  const { sortBy, ...places } = filters;
  const isFiltered = Boolean(searchType || Object.values(places).some(Boolean));
  const clear = () => {
    setSearchQuery("");
    search.setSearchType(undefined);
    search.setFilters({ sortBy });
  };

  return (
    <div className="space-y-4">
      <SearchHeader
        searchQuery={searchQuery}
        title={
          <>
            Find your <span className="text-brand-blue">campus</span>
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-full sm:max-w-md sm:flex-1">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search campuses by name, code or place"
            />
          </div>
          <CampusFilters {...search} />
        </div>
      </SearchHeader>
      <SearchResults
        search={search}
        getKey={(campus) => campus.id}
        renderCard={(campus) => <CampusSearchCard campus={campus} />}
        noun="campuses"
        empty={
          isFiltered
            ? {
                title: "No campuses match these filters",
                description: "Try another zone or affiliation.",
              }
            : {
                title: "No campuses match",
                description: "Check the spelling, or search by code.",
              }
        }
        onClear={isFiltered || searchQuery ? clear : undefined}
        clearLabel={isFiltered ? "Clear filters" : "Clear search"}
      />
    </div>
  );
}
