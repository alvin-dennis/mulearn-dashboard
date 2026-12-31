"use client";

import { useMemo, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import type { InterestGroup } from "@/features/interest-groups/schemas";
import { SearchInput } from "@/features/search/components/SearchInput";
import { InterestGroupCard } from "./ig-card";

type InterestGroupsGridProps = {
  groups: InterestGroup[];
  isLoading?: boolean;
};

const GRID_CLASS = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3";

export function InterestGroupsGrid({
  groups,
  isLoading,
}: InterestGroupsGridProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredGroups = useMemo(
    () =>
      groups.filter((group) =>
        group.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [groups, searchQuery],
  );

  return (
    <div className="space-y-4">
      <div className="w-full sm:max-w-sm">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search interest groups"
        />
      </div>

      {isLoading ? (
        <div className={GRID_CLASS} aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: stable skeleton list
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : filteredGroups.length === 0 ? (
        <StateDisplay
          variant="no-results"
          className="rounded-2xl border border-border bg-card"
          description={
            searchQuery ? undefined : "Check back later for new groups."
          }
        />
      ) : (
        <>
          <div className={GRID_CLASS}>
            {filteredGroups.map((group) => (
              <InterestGroupCard key={group.id} group={group} />
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            Showing {filteredGroups.length} of {groups.length} interest group
            {groups.length !== 1 ? "s" : ""}
          </p>
        </>
      )}
    </div>
  );
}
