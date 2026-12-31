/**
 * Activity Heatmap Component
 *
 * 📍 src/features/profile/components/activity-heatmap.tsx
 *
 * GitHub-style contribution heatmap for karma activities.
 * Shows last 52 weeks of activity with color intensity.
 */

"use client";

import { useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatShortDate } from "@/lib/datetime";
import type { UserLogData } from "../schemas";
import { buildHeatmapData, toDateKey } from "../utils/activity.utils";

interface ActivityHeatmapProps {
  userLog?: UserLogData;
  isLoading?: boolean;
}

// Color intensity levels
export const COLORS = {
  empty: "bg-muted",
  level1: "bg-brand-blue/25",
  level2: "bg-brand-blue/50",
  level3: "bg-brand-blue/75",
  level4: "bg-brand-blue",
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function getColorLevel(karma: number, maxKarma: number): string {
  if (karma === 0) return COLORS.empty;
  const ratio = karma / maxKarma;
  if (ratio <= 0.25) return COLORS.level1;
  if (ratio <= 0.5) return COLORS.level2;
  if (ratio <= 0.75) return COLORS.level3;
  return COLORS.level4;
}

export function ActivityHeatmap({ userLog, isLoading }: ActivityHeatmapProps) {
  const { activityMap, maxKarma, weeks, windowKarma, monthLabels, today } =
    useMemo(() => {
      const now = new Date();
      return { ...buildHeatmapData(userLog, now), today: now };
    }, [userLog]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-35 w-full" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Activity Overview
          </h2>
          <p className="text-sm text-muted-foreground">
            {windowKarma.toLocaleString()} karma earned in the last year
          </p>
        </div>
        {/* Legend */}
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span>Less</span>
          {Object.entries(COLORS).map(([level, color]) => (
            <div key={level} className={`size-3 rounded-[3px] ${color}`} />
          ))}
          <span>More</span>
        </div>
      </div>

      {/* Heatmap Grid — the whole year fits the card; phones scroll it. The
          reversed row makes the scroll start at the newest weeks. */}
      <div className="flex flex-row-reverse overflow-x-auto">
        <div className="min-w-160 flex-1 sm:min-w-0">
          {/* Month labels — absolutely positioned so each sits above its week
              column; flex margins would compound and drift across the year.
              The right padding keeps a label over the last week inside. */}
          <div className="relative mr-3 mb-1 ml-10 h-4">
            {monthLabels.map(({ month, weekIndex }) => (
              <span
                key={`${month}-${weekIndex}`}
                className="absolute top-0 text-xs text-muted-foreground"
                style={{ left: `${(weekIndex / weeks.length) * 100}%` }}
              >
                {month}
              </span>
            ))}
          </div>

          <div className="mr-3 flex">
            {/* Day labels */}
            <div className="mr-2 flex w-8 shrink-0 flex-col gap-[3px]">
              {DAYS.map((day, i) => (
                <div
                  key={day}
                  className="flex min-h-0 flex-1 items-center text-xs leading-none text-muted-foreground"
                >
                  {i % 2 === 1 ? day : ""}
                </div>
              ))}
            </div>

            {/* Weeks grid */}
            <div className="flex min-w-0 flex-1">
              {weeks.map((week) => (
                // The gap is inside each column, so columns are exact
                // fractions of the width and line up with the month labels.
                <div
                  key={`week-${toDateKey(week[0])}`}
                  className="flex min-w-0 flex-1 flex-col gap-[3px] pr-[3px]"
                >
                  {week.map((day) => {
                    const dateStr = toDateKey(day);
                    const karma = activityMap.get(dateStr) || 0;
                    const isFuture = day > today;

                    return (
                      <div
                        key={dateStr}
                        title={
                          isFuture
                            ? undefined
                            : `${karma} karma on ${formatShortDate(day.toISOString())}`
                        }
                        className={`aspect-square w-full rounded-[3px] ${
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
        </div>
      </div>
    </div>
  );
}
