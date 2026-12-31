"use client";

import { useSearchParams } from "next/navigation";
import { useSearchUsers } from "../hooks";
import { SearchHeader, useSearchAddress } from "./SearchHeader";
import { SearchInput } from "./SearchInput";
import { SearchResults } from "./SearchResults";
import { UserSearchCard } from "./UserSearchCard";

export function StudentsSearchClient() {
  const search = useSearchUsers(useSearchParams().get("q") ?? "");
  const { searchQuery, setSearchQuery } = search;
  useSearchAddress({ q: searchQuery });

  return (
    <div className="space-y-4">
      <SearchHeader
        searchQuery={searchQuery}
        title={
          <>
            Find & <span className="text-brand-blue">Connect</span>
          </>
        }
      >
        <div className="w-full sm:max-w-md">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search learners by name or µID"
          />
        </div>
      </SearchHeader>
      <SearchResults
        search={search}
        getKey={(user) => user.muid}
        renderCard={(user) => <UserSearchCard user={user} />}
        noun="learners"
        empty={{
          title: "We couldn't find anyone",
          description: "Check the spelling, or search by µID.",
        }}
        onClear={searchQuery ? () => setSearchQuery("") : undefined}
      />
    </div>
  );
}
