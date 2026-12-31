/**
 * Basic Details Tab Component
 *
 * 📍 src/features/profile/components/basic-details.tsx
 *
 * Shows interest groups, activity heatmap and karma distribution chart.
 */

"use client";

import { QueryErrorState } from "@/components/ui/query-error-state";
import type { UserLogData, UserProfile } from "../schemas";
import { ActivityHeatmap } from "./activity-heatmap";
import { IGSelector } from "./ig-selector";
import { KarmaDistribution } from "./karma-distribution";

interface BasicDetailsProps {
  profile: UserProfile;
  userLog?: UserLogData;
  isLoading?: boolean;
  logError?: unknown;
  onRetryLog?: () => void;
  isOwnProfile?: boolean;
  onSaveInterestGroups?: (groupIds: string[]) => Promise<void>;
}

export function BasicDetails({
  profile,
  userLog,
  isLoading,
  logError,
  onRetryLog,
  isOwnProfile = true,
  onSaveInterestGroups,
}: BasicDetailsProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Interest Groups Selector */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <IGSelector
          userInterestGroups={profile.interest_groups}
          isOwnProfile={isOwnProfile}
          onSave={onSaveInterestGroups}
          maxGroups={profile.max_interest_groups}
        />
      </div>

      {/* Activity Heatmap */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        {logError && !userLog ? (
          <QueryErrorState
            title="Couldn't load activity"
            error={logError}
            onRetry={onRetryLog}
          />
        ) : (
          <ActivityHeatmap userLog={userLog} isLoading={isLoading} />
        )}
      </div>

      {/* Grows so this column ends level with the sidebar */}
      <div className="flex-1 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <KarmaDistribution profile={profile} isOwnProfile={isOwnProfile} />
      </div>
    </div>
  );
}
