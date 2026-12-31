"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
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
      <div className="flex items-center select-none gap-2 pr-1">
        <Skeleton className="w-10 h-10 rounded-full shrink-0" />
        <div className="flex flex-col gap-1">
          <Skeleton className="w-14 h-3.5 rounded" />
          <Skeleton className="w-24 h-4 rounded-full" />
        </div>
      </div>
    );
  }

  if (error || !levelData) {
    return null;
  }

  const currentLevel = levelData.level_order || 1;
  const levelName = levelData.level_name || `Level ${currentLevel}`;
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
    <div className="flex items-center select-none">
      {/* Level icon container */}
      <div className="relative z-20 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-background bg-gradient-to-r from-brand-purple to-brand-blue shadow-md">
        <Image
          src={badgeSrc}
          alt={levelName}
          width={28}
          height={28}
          className="object-contain"
          priority
        />
      </div>

      {/* Progress details container */}
      <div className="relative -ml-3 flex flex-col items-start justify-center">
        {/* Blue Level Badge */}
        <div className="z-10 rounded-tr rounded-bl bg-brand-blue px-3 py-0.5 text-[10px] font-bold text-on-brand shadow-sm leading-none">
          {levelName}
        </div>

        {/* Progress Bar Capsule */}
        <div
          className={cn(
            "relative h-5 w-28 overflow-hidden rounded-tr-full rounded-br-full rounded-tl-full bg-overlay/80 flex items-center shadow-inner border border-border",
            isMaxLevel && "bg-success/20 border-success/30",
          )}
        >
          {/* Progress fill */}
          {isMaxLevel ? (
            <div className="h-full w-full bg-success flex items-center justify-center text-[9px] font-bold text-on-brand">
              Max Level Reached!
            </div>
          ) : (
            <>
              <div
                key={progressPercent}
                className="h-full bg-gradient-to-r from-chart-4 via-warning to-destructive rounded-tr-full rounded-br-full rounded-tl-full"
                style={{ width: `${progressPercent}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-end pr-2 text-[9px] font-semibold text-on-overlay/95 drop-shadow-[0_1px_1px_var(--overlay)]">
                {userKarma}/{levelKarmaRequirement}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
