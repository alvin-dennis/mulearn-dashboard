"use client";

import { format } from "date-fns";
import { useState } from "react";
import { useUserInfo, useUserProfile } from "@/features/auth/hooks/use-session";
import { useUIStore } from "@/stores/ui-store";
import {
  useDashboardCalendar,
  useInterestGroupsList,
  useLearnerHomeSummary,
} from "../hooks";
import { flattenDashboardCalendar } from "../utils";
import { EventCalendarCard } from "./event-calendar-card";
import { EventsSliderCard } from "./events-slider-card";
import { HeroCard } from "./hero-card";
import { InterestGroupsCard } from "./interest-groups-card";
import { KarmaEarnersCard } from "./karma-earners-card";
import { LearningCirclesCard } from "./learning-circles-card";
import { QuickActionRow } from "./quick-action-row";
import { RecentActivityCard } from "./recent-activity-card";
import { WelcomeChecklist } from "./welcome-checklist";

export function MuLearnerHome() {
  const { data: userInfo } = useUserInfo();
  const { data: userProfile } = useUserProfile();
  const {
    data: interestGroups,
    isLoading: loadingGroups,
    error: groupsError,
    refetch: refetchGroups,
  } = useInterestGroupsList();
  const {
    data: summary,
    error: summaryError,
    refetch: refetchSummary,
  } = useLearnerHomeSummary();
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const { data: calendarData, isLoading: loadingCalendar } =
    useDashboardCalendar({
      month: format(calendarMonth, "MMMM"),
      year: calendarMonth.getFullYear(),
    });

  const displayName = userInfo?.full_name?.split(" ")[0] ?? "Learner";
  const groups = interestGroups ?? [];

  const circleCount = summary?.quick_action_counts.circles;
  const rank = summary?.stats.rank ?? userProfile?.rank ?? null;

  const isChecklistHidden = useUIStore((state) => state.isChecklistHidden);
  const hideChecklist = useUIStore((state) => state.hideChecklist);
  const hasInterestGroup = (userProfile?.interest_groups.length ?? 0) > 0;
  const hasDiscord = userInfo?.exist_in_guild === true;
  // Waits for both queries, so a finished step never flashes as unfinished.
  const showChecklist =
    !isChecklistHidden &&
    !!userInfo &&
    !!userProfile &&
    !(hasInterestGroup && hasDiscord);

  return (
    <div className="space-y-4">
      {showChecklist ? (
        <WelcomeChecklist
          name={displayName}
          hasInterestGroup={hasInterestGroup}
          hasDiscord={hasDiscord}
          onHide={hideChecklist}
        />
      ) : (
        <HeroCard
          name={displayName}
          nextMeeting={summary?.next_meeting}
          karma={summary?.stats.total_karma}
          weeklyKarma={summary?.stats.weekly_karma}
          rank={rank}
          activeCircles={circleCount}
          streakDays={summary?.stats.streak_days}
          statsError={summary ? undefined : summaryError}
          onRetryStats={() => refetchSummary()}
        />
      )}

      <QuickActionRow circleCount={circleCount} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <EventsSliderCard />
        <EventCalendarCard
          events={flattenDashboardCalendar(calendarData)}
          isLoading={loadingCalendar}
          onMonthChange={setCalendarMonth}
        />
      </div>

      <LearningCirclesCard userInterestGroups={userProfile?.interest_groups} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <InterestGroupsCard
          groups={groups}
          isLoading={loadingGroups}
          error={interestGroups ? undefined : groupsError}
          onRetry={() => refetchGroups()}
        />
        <KarmaEarnersCard />
        <RecentActivityCard />
      </div>
    </div>
  );
}
