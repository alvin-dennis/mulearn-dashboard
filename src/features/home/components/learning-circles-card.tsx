"use client";

import { Plus, Users } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { useCircles } from "@/features/learning-circle";
import type { LearningCircle } from "@/features/learning-circle/schemas/circle.schema";

type LearningCirclesCardProps = {
  // Only the interest-group name is used (matched against circle names), so accept
  // any shape carrying a name — keeps this compatible with the canonical
  // UserProfile["interest_groups"] type.
  userInterestGroups?: { name: string }[];
};

export function LearningCirclesCard({
  userInterestGroups,
}: LearningCirclesCardProps) {
  const { data, isLoading, error, refetch } = useCircles();
  const circles = data?.circles;
  const igNames = new Set(
    (userInterestGroups ?? []).map((ig) => ig.name.toLowerCase()),
  );
  const filtered =
    igNames.size > 0
      ? (circles ?? []).filter((c) => igNames.has(c.ig.toLowerCase()))
      : (circles ?? []);
  const visible = filtered.slice(0, 4);
  const hasCircles = visible.length > 0;

  return (
    <section aria-label="Learning Circles" className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Learning Circles
          </h2>
          {hasCircles && data && (
            <p className="text-sm text-muted-foreground">
              {visible.length} of {data.pagination.count.toLocaleString()}{" "}
              circles
            </p>
          )}
        </div>
        {hasCircles && (
          <div className="flex gap-2">
            {filtered.length > 4 && (
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/learning-circle">
                  +{filtered.length - 4} more
                </Link>
              </Button>
            )}
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/learning-circle">View all</Link>
            </Button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-2xl" />
          ))}
        </div>
      ) : error && !data ? (
        <div className="rounded-2xl border border-border bg-card">
          <QueryErrorState
            title="Couldn't load learning circles"
            error={error}
            onRetry={() => refetch()}
          />
        </div>
      ) : hasCircles ? (
        // Phones swipe through the cards, which run to the screen edge.
        <ul className="-mr-4 flex snap-x gap-3 overflow-x-auto pr-4 sm:mr-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pr-0 lg:grid-cols-4">
          {visible.map((circle) => (
            <CircleItem key={circle.id} circle={circle} />
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-border bg-card">
          <StateDisplay
            variant="no-results"
            size="sm"
            titleAs="h3"
            className="py-6"
            title={
              circles?.length
                ? "No circles in your interest groups yet"
                : "No circles yet"
            }
            description="Join or create a learning circle to collaborate with peers."
            action={
              <Button asChild size="sm">
                <Link href="/dashboard/learning-circle">
                  <Plus className="size-3.5" />
                  Create Circle
                </Link>
              </Button>
            }
          />
        </div>
      )}
    </section>
  );
}

function CircleItem({ circle }: { circle: LearningCircle }) {
  const faces = circle.member_info.slice(0, 3);
  return (
    <li className="w-64 shrink-0 snap-start sm:w-auto">
      <Link
        href={`/dashboard/learning-circle/${circle.id}`}
        className="group flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-4 outline-none transition-colors hover:border-brand-blue focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
          <Users className="size-5" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span
            className="line-clamp-2 text-sm font-semibold text-foreground wrap-anywhere group-hover:text-brand-blue"
            title={circle.title}
          >
            {circle.title}
          </span>
          <span
            className="block truncate text-xs text-muted-foreground"
            title={circle.ig}
          >
            {circle.ig}
          </span>
        </span>
        <span className="mt-auto flex items-center gap-2">
          {faces.length > 0 && (
            <span aria-hidden="true" className="flex -space-x-2">
              {faces.map((member) => (
                <Avatar
                  key={member.id}
                  className="size-8 border-2 border-card bg-card"
                >
                  <AvatarImage
                    src={member.profile_pic ?? undefined}
                    alt=""
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-brand-blue/10 text-xs font-bold text-brand-blue">
                    {member.full_name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              ))}
            </span>
          )}
          <span className="text-xs text-muted-foreground">
            {circle.total_members ?? "—"}{" "}
            {circle.total_members === 1 ? "member" : "members"}
          </span>
        </span>
      </Link>
    </li>
  );
}
