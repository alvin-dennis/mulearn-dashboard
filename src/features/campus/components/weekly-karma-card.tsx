"use client";

import { format, parseISO } from "date-fns";
import { BarList } from "@/components/ui/bar-list";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StateDisplay } from "@/components/ui/state-display";
import type { WeeklyKarmaCardProps } from "../types";

export const WeeklyKarmaCard = ({ data = [] }: WeeklyKarmaCardProps) => {
  const hasKarma = data.some((day) => day.value > 0);

  return (
    <Card className="gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Weekly Karma Trend</CardTitle>
        <CardDescription>Last 7 days</CardDescription>
      </CardHeader>
      <CardContent>
        {hasKarma ? (
          <BarList
            label="Karma earned each day"
            items={data.map((day) => ({
              key: day.date,
              label: format(parseISO(day.date), "EEE d MMM"),
              value: day.value,
            }))}
          />
        ) : (
          <StateDisplay
            variant="no-results"
            size="sm"
            className="py-2"
            title="No karma earned this week"
            description="The trend fills in as members finish tasks."
          />
        )}
      </CardContent>
    </Card>
  );
};
