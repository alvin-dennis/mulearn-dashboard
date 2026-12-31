"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserLevelFeed } from "../hooks/useUserLevelFeed";

export function GameProgressBar() {
  const [mounted, setMounted] = useState(false);
  const { data: levelData, isLoading, error } = useUserLevelFeed();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Return skeleton during SSR and initial client render to prevent hydration mismatch,
  // or when actively fetching data
  if (!mounted || isLoading) {
    return (
      <div className="flex items-center gap-2">
        <Skeleton className="size-8 shrink-0 rounded-full" />
        <Skeleton className="h-3.5 w-12 rounded" />
        <Skeleton className="hidden h-1.5 w-20 rounded-full md:block" />
      </div>
    );
  }

  if (error || !levelData) {
    return null;
  }

  const currentLevel = levelData.level_order || 1;
  const userKarma = levelData.user_karma || 0;
  const levelKarmaRequirement = levelData.level_karma || 0;

  // Level 7 is the max level
  const isMaxLevel = currentLevel >= 7;

  // Calculate progress percent
  const progressPercent = isMaxLevel
    ? 100
    : levelKarmaRequirement > 0
      ? Math.min((userKarma / levelKarmaRequirement) * 100, 100)
      : 0;

  const badgeSrc = `/images/levels/level${Math.min(Math.max(currentLevel, 1), 7)}.webp`;

  return (
    <div className="flex items-center gap-2 whitespace-nowrap text-xs">
      <Image
        src={badgeSrc}
        alt=""
        width={32}
        height={32}
        className="size-8 shrink-0 object-contain"
        priority
      />
      <span className="font-semibold text-foreground">
        Level {currentLevel}
      </span>
      <span className="hidden text-muted-foreground tabular-nums md:inline">
        {isMaxLevel
          ? "Top level"
          : `${userKarma.toLocaleString()}/${levelKarmaRequirement.toLocaleString()}`}
      </span>
      {/* The numbers beside it already say this to screen readers. */}
      <div
        aria-hidden="true"
        className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-brand-blue/10 md:block"
      >
        <div
          className="h-full rounded-full bg-warning"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}
