"use client";

import Image from "next/image";
import { type CSSProperties, type ReactNode, useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useUserLevelFeed } from "../hooks/useUserLevelFeed";

const MAX_LEVEL = 7;

/** The learner's level and how far they are towards the next one. */
function useLevelProgress() {
  const { data, isLoading, error } = useUserLevelFeed();
  if (error || !data) return { isLoading, progress: null };

  const level = data.level_order || 1;
  const karma = data.user_karma || 0;
  const goal = data.level_karma || 0;
  const isMaxLevel = level >= MAX_LEVEL;

  return {
    isLoading,
    progress: {
      level,
      isMaxLevel,
      karmaLeft: Math.max(goal - karma, 0),
      karmaLabel: isMaxLevel
        ? "Top level"
        : `${karma.toLocaleString()}/${goal.toLocaleString()}`,
      percent: isMaxLevel
        ? 100
        : goal > 0
          ? Math.min((karma / goal) * 100, 100)
          : 0,
      badgeSrc: `/images/levels/level${Math.min(Math.max(level, 1), MAX_LEVEL)}.webp`,
    },
  };
}

/** The numbers beside it already say this to screen readers. */
function ProgressTrack({
  percent,
  className,
}: {
  percent: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "h-1.5 overflow-hidden rounded-full bg-brand-blue/10",
        className,
      )}
    >
      <div
        className="h-full rounded-full bg-warning"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

/** Level in the desktop topbar. Phones show LevelCard in the account menu. */
export function GameProgressBar() {
  const [mounted, setMounted] = useState(false);
  const { progress, isLoading } = useLevelProgress();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Return skeleton during SSR and initial client render to prevent hydration mismatch,
  // or when actively fetching data
  if (!mounted || isLoading) {
    return (
      <div className="hidden items-center gap-2 md:flex">
        <Skeleton className="size-8 shrink-0 rounded-full" />
        <Skeleton className="h-3.5 w-12 rounded" />
        <Skeleton className="h-1.5 w-20 rounded-full" />
      </div>
    );
  }

  if (!progress) return null;

  return (
    <div className="hidden items-center gap-2 whitespace-nowrap text-xs md:flex">
      <Image
        src={progress.badgeSrc}
        alt=""
        width={32}
        height={32}
        className="size-8 shrink-0 object-contain"
        priority
      />
      <span className="font-semibold text-foreground">
        Level {progress.level}
      </span>
      <span className="text-muted-foreground tabular-nums">
        {progress.karmaLabel}
      </span>
      <ProgressTrack percent={progress.percent} className="w-20" />
    </div>
  );
}

/** Level, karma and progress, for the account menu on phones. */
export function LevelCard() {
  const { progress, isLoading } = useLevelProgress();

  if (isLoading) return <Skeleton className="h-20 w-full rounded-xl" />;
  if (!progress) return null;

  return (
    <div className="flex items-center gap-3 rounded-xl bg-brand-blue/10 p-3">
      <Image
        src={progress.badgeSrc}
        alt=""
        width={56}
        height={56}
        className="size-14 shrink-0 object-contain"
      />
      <div className="min-w-0 flex-1 space-y-1.5 text-xs">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2">
          <span className="text-sm font-bold text-brand-blue">
            Level {progress.level}
          </span>
          <span className="tabular-nums">{progress.karmaLabel}</span>
        </div>
        <ProgressTrack
          percent={progress.percent}
          className="bg-brand-blue/20"
        />
        {!progress.isMaxLevel && progress.karmaLeft > 0 && (
          <p className="text-muted-foreground">
            {progress.karmaLeft.toLocaleString()} karma to go
          </p>
        )}
      </div>
    </div>
  );
}

/** On phones, rings the profile photo with progress to the next level. */
export function LevelRing({ children }: { children: ReactNode }) {
  const { progress } = useLevelProgress();

  return (
    <span
      className="rounded-full max-md:bg-[conic-gradient(var(--brand-blue)_var(--level-progress),var(--border)_0)] max-md:p-1 max-md:*:ring-2 max-md:*:ring-background"
      style={
        { "--level-progress": `${progress?.percent ?? 0}%` } as CSSProperties
      }
    >
      {children}
    </span>
  );
}
