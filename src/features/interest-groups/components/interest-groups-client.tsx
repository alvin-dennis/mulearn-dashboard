/**
 * Interest Groups Client Component
 *
 * 📍 src/features/interest-groups/components/interest-groups-client.tsx
 *
 * Client component wrapper for the interest groups listing page.
 */

"use client";

import { PageBanner } from "@/components/ui/page-banner";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { useInterestGroupsList } from "../hooks";
import { InterestGroupsGrid } from "./interest-groups-grid";

export function InterestGroupsClient() {
  const { data, isLoading, error, refetch } = useInterestGroupsList();

  const groups = data?.response?.interestGroup || [];

  return (
    <div className="w-full space-y-4">
      <PageBanner
        title={
          <>
            Find your <span className="text-brand-blue">tribe</span>
          </>
        }
        description="Join communities that share your passion. Connect, learn, and grow with like-minded individuals."
        illustration="/images/illustrations/team-spirit.svg"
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
