/**
 * Interest Groups Client Component
 *
 * 📍 src/features/interest-groups/components/interest-groups-client.tsx
 *
 * Client component wrapper for the interest groups listing page.
 */

"use client";

import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { useInterestGroupsList } from "../hooks";
import { InterestGroupsGrid } from "./interest-groups-grid";

export function InterestGroupsClient() {
  const { data, isLoading, error, refetch } = useInterestGroupsList();

  const groups = data?.response?.interestGroup || [];

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Interest Groups"
        description="Join communities that share your passion. Connect, learn, and grow with like-minded individuals."
      />

      {error ? (
        <QueryErrorState
          title="Interest groups didn't load"
          error={error}
          onRetry={() => refetch()}
        />
      ) : (
        <InterestGroupsGrid groups={groups} isLoading={isLoading} />
      )}
    </div>
  );
}
