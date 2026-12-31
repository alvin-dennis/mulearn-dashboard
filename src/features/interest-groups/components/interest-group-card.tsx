/**
 * Interest Group Card Component
 *
 * 📍 src/features/interest-groups/components/interest-group-card.tsx
 *
 * Plain card. Only the icon tile and the cluster chip carry colour.
 */
"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getClusterStyle } from "../lib/cluster";
import type { InterestGroup } from "../schemas/interest-groups.schema";
import { IGIcon } from "./ig-icon";

type InterestGroupCardProps = {
  group: InterestGroup;
};

export function InterestGroupCard({ group }: InterestGroupCardProps) {
  const cluster = getClusterStyle(group.category);
  const category = cluster?.label ?? group.category;
  const facts = [
    group.code,
    group.members != null &&
      `${group.members.toLocaleString()} active ${group.members === 1 ? "member" : "members"}`,
  ].filter(Boolean);

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-border bg-card p-4 transition-colors focus-within:border-brand-blue hover:border-brand-blue/50">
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

      <h2 className="mt-3 text-base font-semibold leading-snug text-foreground">
        <Link
          href={`/dashboard/interest-groups/${group.id}`}
          className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
        >
          {group.name}
        </Link>
      </h2>
      {facts.length > 0 && (
        <p className="mt-0.5 text-sm text-muted-foreground">
          {facts.join(" · ")}
        </p>
      )}

      <div className="mt-auto pt-3">
        <div
          aria-hidden="true"
          className="flex items-center justify-end gap-1 border-t border-border pt-3 text-sm font-medium text-brand-blue"
        >
          View Group
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </article>
  );
}
