/**
 * Interest Group Card Component
 *
 * 📍 src/features/manage-ig/components/ig-card.tsx
 *
 * Looks like the card learners see, but leads with Edit.
 */

"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IGIcon } from "@/features/interest-groups";
import { getClusterStyle } from "@/features/interest-groups/lib/cluster";
import type { InterestGroup } from "@/features/interest-groups/schemas";
import { cn } from "@/lib/utils";

export function InterestGroupCard({ group }: { group: InterestGroup }) {
  const cluster = getClusterStyle(group.category);
  const category = cluster?.label ?? group.category;
  const facts = [
    group.code,
    group.members != null &&
      `${group.members.toLocaleString()} active ${group.members === 1 ? "member" : "members"}`,
  ].filter(Boolean);

  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <IGIcon
          src={group.icon_image}
          size={40}
          className={cn("rounded-xl border-0", cluster?.chipClass)}
        />
        {category && (
          <Badge
            variant="secondary"
            className={cn("uppercase tracking-wide", cluster?.chipClass)}
          >
            {category}
          </Badge>
        )}
      </div>

      <h2 className="mt-3 text-base font-semibold leading-snug text-foreground wrap-anywhere">
        {group.name}
      </h2>
      {facts.length > 0 && (
        <p className="mt-0.5 text-sm text-muted-foreground">
          {facts.join(" · ")}
        </p>
      )}

      <div className="mt-auto pt-3">
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
          <Button asChild variant="link" size="sm">
            <Link href={`/dashboard/interest-groups/${group.id}`}>
              View page<span className="sr-only"> of {group.name}</span>
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href={`/dashboard/edit-ig/${group.id}`}>
              Edit<span className="sr-only"> {group.name}</span>
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={`/dashboard/ig-tasks?ig_id=${group.id}`}>
              Manage tasks<span className="sr-only"> of {group.name}</span>
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
