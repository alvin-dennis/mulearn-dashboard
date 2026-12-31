"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type ReactNode, useCallback } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import {
  type Category,
  CategorySelector,
  type TimeFrame,
  TimeFrameToggle,
} from "..";

interface LeaderboardControlsProps {
  category: Category;
  /** Left out by boards that pick their period another way. */
  timeframe?: TimeFrame;
  /** The search box, beside the time period, and any other filters. */
  search: ReactNode;
  /** The board for the selected tab. */
  children: ReactNode;
}

const DESCRIPTIONS: Record<Category, string> = {
  students: "Recognizing top learners in the µLearn community.",
  campus: "Recognizing top campuses in the µLearn community.",
  "campus-score": "Ranking campuses by student karma and approved campus work.",
};

export function LeaderboardControls({
  category,
  timeframe,
  search,
  children,
}: LeaderboardControlsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(name, value);
      return params.toString();
    },
    [searchParams],
  );

  const updateParam = (key: string, value: string) => {
    router.push(`${pathname}?${createQueryString(key, value)}`);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={<span className="text-brand-blue">Leaderboard</span>}
        description={DESCRIPTIONS[category]}
      />

      <Tabs
        value={category}
        onValueChange={(value) => updateParam("category", value)}
        className="gap-4"
      >
        <CategorySelector />
        <TabsContent value={category} className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {search}
            {timeframe && (
              <TimeFrameToggle
                selected={timeframe}
                onChange={(val) => updateParam("timeframe", val)}
              />
            )}
          </div>
          {children}
        </TabsContent>
      </Tabs>
    </div>
  );
}
