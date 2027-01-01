/**
 * Interest Groups Grid Component
 *
 * 📍 src/features/interest-groups/components/interest-groups-grid.tsx
 *
 * Cluster tabs, search and the card grid.
 */

"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SearchInput } from "@/features/search/components/SearchInput";
import { CLUSTER_KEYS, getClusterStyle } from "../lib/cluster";
import type { InterestGroup } from "../schemas/interest-groups.schema";
import { InterestGroupCard } from "./interest-group-card";

type InterestGroupsGridProps = {
  groups: InterestGroup[];
  isLoading?: boolean;
};

const ALL = "all";
const GRID_CLASS =
  "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

function isInCluster(group: InterestGroup, cluster: string) {
  return cluster === ALL || group.category?.trim().toLowerCase() === cluster;
}

export function InterestGroupsGrid({
  groups,
  isLoading,
}: InterestGroupsGridProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [cluster, setCluster] = useState(ALL);

  const tabs = useMemo(
    () => [
      { value: ALL, label: "All", count: groups.length },
      ...CLUSTER_KEYS.map((key) => ({
        value: key,
        label: getClusterStyle(key)?.label ?? key,
        count: groups.filter((group) => isInCluster(group, key)).length,
      })).filter((tab) => tab.count > 0),
    ],
    [groups],
  );

  const filteredGroups = useMemo(
    () =>
      groups.filter(
        (group) =>
          isInCluster(group, cluster) &&
          group.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [groups, searchQuery, cluster],
  );

  return (
    <Tabs value={cluster} onValueChange={setCluster} className="gap-4">
      {tabs.length > 1 && (
        <TabsList
          aria-label="Filter by cluster"
          className="justify-start overflow-x-auto"
        >
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label} ({tab.count.toLocaleString()})
            </TabsTrigger>
          ))}
        </TabsList>
      )}

      <div className="w-full sm:max-w-sm">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search interest groups"
        />
      </div>

      <TabsContent value={cluster} className="space-y-4">
        {isLoading ? (
          <div className={GRID_CLASS} aria-busy="true">
            {Array.from({ length: 8 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: stable skeleton list
              <Skeleton key={i} className="h-40 rounded-2xl" />
            ))}
          </div>
        ) : filteredGroups.length === 0 ? (
          <StateDisplay
            variant="no-results"
            className="rounded-2xl border border-border bg-card"
            title={searchQuery ? "No groups match your search" : undefined}
            description={
              searchQuery
                ? "Try another word or cluster."
                : "Check back later for new groups."
            }
            action={
              searchQuery ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchQuery("");
                    setCluster(ALL);
                  }}
                >
                  Clear search
                </Button>
              ) : undefined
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
      </TabsContent>
    </Tabs>
  );
}
