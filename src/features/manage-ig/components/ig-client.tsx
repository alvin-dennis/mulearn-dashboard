"use client";

import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { useInterestGroupsList } from "@/features/interest-groups";
import { InterestGroupsGrid } from "./ig-grid";

export function IGClient() {
  const { data, isLoading, error, refetch } = useInterestGroupsList();

  return (
    <div className="space-y-5">
      <PageHeader
        title={
          <>
            Edit Interest <span className="text-brand-blue">Groups</span>
          </>
        }
        description="Update what learners see on each group's page"
      />

      {error ? (
        <QueryErrorState
          title="Couldn't load the interest groups"
          error={error}
          onRetry={() => refetch()}
        />
      ) : (
        <InterestGroupsGrid
          groups={data?.response?.interestGroup ?? []}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}
