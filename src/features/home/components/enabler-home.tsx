"use client";

import { format } from "date-fns";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PageBanner } from "@/components/ui/page-banner";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserInfo } from "@/features/auth/hooks/use-session";
import { WeeklyKarmaCard } from "@/features/campus/components";
import {
  useCampusLeaderboard,
  useCampusOverview,
} from "@/features/campus-manage/hooks";
import { useCampusHomeSummary, useDashboardCalendar } from "../hooks";
import { flattenDashboardCalendar } from "../utils";
import { CampusStatCards } from "./campus/campus-stat-cards";
import { CircleHealthCard } from "./campus/circle-health-card";
import { MemberFunnelCard } from "./campus/member-funnel-card";
import { NextEventCard } from "./campus/next-event-card";
import { RecentActivityCard } from "./campus/recent-activity-card";
import { TopStudentsCard } from "./campus/top-students-card";
import { EventCalendarCard } from "./event-calendar-card";
import { getGreeting } from "./hero-card";

export function EnablerHome() {
  const { data: userInfo } = useUserInfo();
  const {
    data: summary,
    isLoading: summaryLoading,
    error: summaryError,
    refetch: refetchSummary,
  } = useCampusHomeSummary();
  const summaryFailed = !!summaryError && !summary;
  const { data: overview } = useCampusOverview();
  const {
    data: leaderboardData,
    isLoading: loadingLeaderboard,
    error: leaderboardError,
    refetch: refetchLeaderboard,
  } = useCampusLeaderboard({
    page: 1,
    orgId: overview?.orgId,
    search: "",
    ig: "",
    category: "",
    alumni: "all",
  });
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const { data: calendarData, isLoading: loadingCalendar } =
    useDashboardCalendar({
      month: format(calendarMonth, "MMMM"),
      year: calendarMonth.getFullYear(),
    });

  const collegeName = summary?.campus.college_name ?? overview?.collegeName;
  const activeMembers = summary?.stat_cards.find(
    ({ key }) => key === "active_members",
  )?.value;
  const activeLabel =
    activeMembers != null &&
    (overview
      ? `${activeMembers.toLocaleString()} of ${overview.totalMembers.toLocaleString()} members active`
      : `${activeMembers.toLocaleString()} active members`);

  const weeklyKarmaData = (overview?.trend ?? []).map((p) => ({
    date: p.label,
    value: p.value,
  }));

  return (
    <div className="space-y-4">
      <PageBanner
        title={
          <>
            {getGreeting()}{" "}
            <span className="text-brand-blue">
              {userInfo?.full_name?.split(" ")[0] ?? "Enabler"}
            </span>
            .
          </>
        }
        description={
          collegeName
            ? [collegeName, activeLabel].filter(Boolean).join(" · ")
            : summaryLoading && <Skeleton className="h-4 w-64 rounded-full" />
        }
        illustration="/images/illustrations/college-students.svg"
      >
        <Button asChild>
          <Link href="/dashboard/campus/manage">Open campus dashboard</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard/manage-events">Create Event</Link>
        </Button>
      </PageBanner>

      {summaryFailed ? (
        <QueryErrorState
          title="Couldn't load your campus summary"
          error={summaryError}
          onRetry={() => refetchSummary()}
        />
      ) : (
        <CampusStatCards
          statCards={summary?.stat_cards}
          karma30Day={overview?.karma30Day}
          isLoading={summaryLoading}
        />
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
        <div className="min-w-0 space-y-4">
          {!summaryFailed && (
            <>
              <MemberFunnelCard
                funnelData={summary?.member_funnel}
                isLoading={summaryLoading}
              />
              <CircleHealthCard
                items={summary?.circle_health}
                isLoading={summaryLoading}
              />
              <RecentActivityCard
                items={summary?.recent_activity}
                isLoading={summaryLoading}
              />
            </>
          )}
          {overview && <WeeklyKarmaCard data={weeklyKarmaData} />}
        </div>
        <div className="min-w-0 space-y-4">
          <EventCalendarCard
            events={flattenDashboardCalendar(calendarData)}
            isLoading={loadingCalendar}
            onMonthChange={setCalendarMonth}
          />
          <TopStudentsCard
            items={leaderboardData?.items}
            isLoading={loadingLeaderboard}
            error={leaderboardData ? undefined : leaderboardError}
            onRetry={() => refetchLeaderboard()}
          />
          <NextEventCard />
        </div>
      </div>
    </div>
  );
}
