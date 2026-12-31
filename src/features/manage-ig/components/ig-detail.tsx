/**
 * Edit Interest Group Page
 *
 * 📍 src/features/manage-ig/components/ig-detail.tsx
 */

"use client";

import { useParams } from "next/navigation";
import { BackLink } from "@/components/ui/back-link";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { useInterestGroupDetail } from "@/features/interest-groups";
import { useOfficeHoursList } from "@/features/weekly-twitches";
import { EditGroupPage } from "./edit-group/edit-group-page";

/**
 * Turn on once image uploads work on the server. Until then the images,
 * community partners and impact projects stay hidden on this page.
 */
const IS_MEDIA_READY = false;

export function IGDetail() {
  const params = useParams();
  const id = (Array.isArray(params?.id) ? params.id[0] : params?.id) ?? "";

  const { data, isLoading, error, refetch } = useInterestGroupDetail(id);
  const group = data?.response?.interestGroup;

  const officeHours = useOfficeHoursList({ pageIndex: 1, perPage: 100 });
  const sessions = (officeHours.data?.data ?? []).filter((session) =>
    session.interest_groups?.includes(group?.name ?? ""),
  );

  if (isLoading) return <EditGroupSkeleton />;

  if (error || !group) {
    return (
      <div className="space-y-5">
        <BackLink href="/dashboard/edit-ig">Interest groups</BackLink>
        {error ? (
          <QueryErrorState
            title="Couldn't load this interest group"
            error={error}
            onRetry={() => refetch()}
          />
        ) : (
          <StateDisplay variant="not-found" />
        )}
      </div>
    );
  }

  return (
    <EditGroupPage
      key={group.id}
      group={group}
      showMedia={IS_MEDIA_READY}
      sessions={sessions}
      sessionsLoading={officeHours.isLoading}
      sessionsError={officeHours.error}
      onRetrySessions={() => officeHours.refetch()}
    />
  );
}

function EditGroupSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true">
      <Skeleton className="h-6 w-40 rounded-full" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-9 w-56 rounded-full" />
          <Skeleton className="h-4 w-40 rounded-full" />
        </div>
        <Skeleton className="h-9 w-56 rounded-full" />
      </div>
      <Skeleton className="h-32 rounded-2xl sm:h-52" />
      <Skeleton className="h-11 w-72 rounded-full" />
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-[32rem] rounded-2xl lg:col-span-2" />
        <div className="space-y-4">
          <Skeleton className="h-60 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
