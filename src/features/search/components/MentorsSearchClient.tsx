"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { RequestSessionDialog } from "@/features/mentor/sessions/components/request-session-dialog";
import { authStore } from "@/lib/auth";
import { useSearchMentors } from "../hooks";
import { SearchHeader, useSearchAddress } from "./SearchHeader";
import { SearchInput } from "./SearchInput";
import { SearchResults } from "./SearchResults";
import { UserSearchCard } from "./UserSearchCard";

export function MentorsSearchClient() {
  const search = useSearchMentors(useSearchParams().get("q") ?? "");
  const { searchQuery, setSearchQuery } = search;
  const [isRequesting, setIsRequesting] = useState(false);
  useSearchAddress({ q: searchQuery });

  return (
    <div className="space-y-4">
      <SearchHeader
        searchQuery={searchQuery}
        title={
          <>
            Find a <span className="text-brand-blue">mentor</span>
          </>
        }
      >
        <div className="w-full sm:max-w-md">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search mentors by name or µID"
          />
        </div>
      </SearchHeader>
      <SearchResults
        search={search}
        getKey={(mentor) => mentor.muid}
        renderCard={(mentor) => (
          <UserSearchCard
            user={mentor}
            onRequestSession={
              authStore.isAuthenticated()
                ? () => setIsRequesting(true)
                : undefined
            }
          />
        )}
        noun="mentors"
        empty={{
          title: "No mentors match",
          description: "Check the spelling, or search by µID.",
        }}
        onClear={searchQuery ? () => setSearchQuery("") : undefined}
      />

      {/* Loads the user's profile, so only once they ask for it. */}
      {isRequesting && (
        <RequestSessionDialog open onOpenChange={setIsRequesting} />
      )}
    </div>
  );
}
