/**
 * Interest Group Learning Circles
 *
 * 📍 src/features/learning-circle/components/ig-learning-circles.tsx
 *
 * Preview of one interest group's circles for its detail page. The IG detail
 * response carries no circles, so they come from the circle list filtered by
 * the group (`?ig=<id>`); "See all" opens the group's full list. Signed-in
 * users only: the circle list answers visitors with a redirect to /login.
 */

"use client";

import { ArrowRight, Users } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCircles } from "../hooks";
import { CircleCard } from "./circle-card";

const PREVIEW_COUNT = 6;

export function IgLearningCircles({ igId }: { igId: string }) {
  const { data, isLoading, isError, refetch } = useCircles("", 1, {
    ig: igId,
  });

  const circles = data?.circles.slice(0, PREVIEW_COUNT) ?? [];
  const total = data?.pagination.count ?? 0;

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="rounded-xl bg-brand-blue/10 p-2 text-brand-blue">
          <Users className="size-5" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">
          Learning circles
        </h2>
        {total > circles.length && (
          <Button variant="outline" size="sm" className="ml-auto" asChild>
            <Link href={`/dashboard/interest-groups/${igId}/learning-circles`}>
              See all {total.toLocaleString()}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-52 rounded-2xl" />
          <Skeleton className="h-52 rounded-2xl" />
        </div>
      ) : isError ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Couldn't load this group's learning circles.
          </p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : circles.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No learning circles in this interest group yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {circles.map((circle) => (
            <CircleCard key={circle.id} circle={circle} />
          ))}
        </div>
      )}
    </section>
  );
}
