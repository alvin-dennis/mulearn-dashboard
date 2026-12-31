"use client";

/**
 * Badges Component
 *
 * 📍 src/features/profile/components/badges.tsx
 *
 * Displays user badges/achievements as earned tasks.
 */

import { Award } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { useBadges } from "../hooks";

interface BadgesProps {
  muid: string;
  isOwnProfile: boolean;
}

export function Badges({ muid, isOwnProfile }: BadgesProps) {
  const { data, isLoading, isError, error, refetch } = useBadges(muid);

  if (isLoading) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-border bg-card p-4 sm:p-5"
      >
        <span className="sr-only">Loading badges</span>
        <Skeleton className="mb-4 h-6 w-28" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((badge) => (
            <div
              key={badge}
              className="flex items-center gap-3 rounded-xl border p-3"
            >
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <Skeleton className="h-4 w-full max-w-28" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-border bg-card">
        <QueryErrorState
          title="Couldn't load badges"
          error={error}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (!data || data.completed_tasks.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card">
        <StateDisplay
          variant="no-tasks"
          size="sm"
          titleAs="h3"
          title="No badges yet"
          description="Badges come from completing tagged tasks."
          action={
            isOwnProfile ? (
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/mujourney">Find a task</Link>
              </Button>
            ) : undefined
          }
        />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <h3 className="mb-4 text-base font-semibold">
        Badges ({data.completed_tasks.length})
      </h3>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.completed_tasks.map((title) => (
          <li
            key={title}
            className="flex items-center gap-3 rounded-xl border p-3"
          >
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Award className="h-5 w-5 text-primary" />
            </div>
            <p className="text-sm font-medium truncate">{title}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
