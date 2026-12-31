"use client";

import { useStudentLevels } from "../hooks";
import { ChartCard } from "@/features/shared";

const levelNumber = (level: string) => Number(level.match(/\d+/)?.[0] ?? 0);

export function StudentLevelsCard() {
  const { data, error, refetch } = useStudentLevels();

  return (
    <ChartCard
      title="Students by Level"
      description="Member count at each µLearn level"
      items={
        data &&
        [...data]
          .sort((a, b) => levelNumber(a.level) - levelNumber(b.level))
          .map(({ level, count }) => ({
            key: level,
            label: level,
            value: count,
          }))
      }
      error={error}
      onRetry={() => refetch()}
      emptyTitle="No level data yet"
      emptyDescription="Levels show up as members earn karma."
    />
  );
}
