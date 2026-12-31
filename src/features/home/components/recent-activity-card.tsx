"use client";

import { format } from "date-fns";
import { Zap } from "lucide-react";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  COLORS,
  getColorLevel,
} from "@/features/profile/components/activity-heatmap";
import { useUserLog } from "@/features/profile/hooks/use-profile";
import {
  buildHeatmapData,
  toDateKey,
} from "@/features/profile/utils/activity.utils";
import { formatShortDate } from "@/lib/datetime";
import { HomeCard } from "./home-card";

const WEEKS_SHOWN = 12;
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

/** The latest weeks of the profile's activity grid. */
export function RecentActivityCard() {
  const { data: userLog, isLoading, error, refetch } = useUserLog();

  const { weeks, activityMap, maxKarma, totalKarma, today } = useMemo(() => {
    const now = new Date();
    const heatmap = buildHeatmapData(userLog, now);
    const recentWeeks = heatmap.weeks.slice(-WEEKS_SHOWN);
    return {
      weeks: recentWeeks,
      activityMap: heatmap.activityMap,
      maxKarma: heatmap.maxKarma,
      totalKarma: recentWeeks
        .flat()
        .reduce(
          (sum, day) => sum + (heatmap.activityMap.get(toDateKey(day)) ?? 0),
          0,
        ),
      today: now,
    };
  }, [userLog]);

  const hasFailed = !!error && !userLog;

  return (
    <HomeCard
      title="Recent activity"
      aside={
        !isLoading &&
        !hasFailed && (
          <Badge variant="warning" className="gap-1">
            <Zap className="size-3" aria-hidden="true" />
            {totalKarma.toLocaleString()} karma
          </Badge>
        )
      }
    >
      {isLoading ? (
        <Skeleton className="min-h-56 w-full flex-1 rounded-xl" />
      ) : hasFailed ? (
        <QueryErrorState
          title="Couldn't load your activity"
          error={error}
          onRetry={() => refetch()}
        />
      ) : (
        <>
          <div className="mx-auto flex w-full max-w-96 flex-1 flex-col justify-center gap-1">
            <div className="ml-9 flex gap-1">
              {weeks.map((week, index) => {
                const isNewMonth =
                  index === 0 ||
                  week[0].getMonth() !== weeks[index - 1][0].getMonth();
                // A month that ends after one column has no room for its name.
                const hasRoom =
                  weeks[index + 1]?.[0].getMonth() === week[0].getMonth();
                return (
                  <span
                    key={toDateKey(week[0])}
                    className="h-4 w-0 flex-1 text-xs whitespace-nowrap text-muted-foreground"
                  >
                    {isNewMonth && hasRoom && format(week[0], "MMM")}
                  </span>
                );
              })}
            </div>
            <div className="flex gap-1">
              <div className="flex w-8 shrink-0 flex-col gap-1">
                {DAY_LABELS.map((label, index) => (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: fixed weekday order
                    key={index}
                    className="flex min-h-0 flex-1 items-center text-xs leading-none text-muted-foreground"
                  >
                    {label}
                  </span>
                ))}
              </div>
              {weeks.map((week) => (
                <div
                  key={toDateKey(week[0])}
                  className="flex min-w-0 flex-1 flex-col gap-1"
                >
                  {week.map((day) => {
                    const dateKey = toDateKey(day);
                    const karma = activityMap.get(dateKey) ?? 0;
                    const isFuture = day > today;
                    return (
                      <div
                        key={dateKey}
                        title={
                          isFuture
                            ? undefined
                            : `${karma} karma on ${formatShortDate(day.toISOString())}`
                        }
                        className={`aspect-square w-full rounded-sm ${
                          isFuture
                            ? "bg-transparent"
                            : getColorLevel(karma, maxKarma)
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>Last {WEEKS_SHOWN} weeks</span>
            <span className="flex items-center gap-1">
              Less
              {Object.entries(COLORS).map(([level, color]) => (
                <span key={level} className={`size-3 rounded-[3px] ${color}`} />
              ))}
              More
            </span>
          </div>
        </>
      )}
    </HomeCard>
  );
}
