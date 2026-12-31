/**
 * Circle Card Component
 *
 * 📍 src/features/learning-circle/components/circle-card.tsx
 *
 * Topic icon and circle name on one line, with the interest group's badge on
 * the top right in its cluster's colour. The title link covers the whole card.
 */

"use client";

import {
  BarChart3,
  Blocks,
  Cloud,
  Code2,
  Cpu,
  Database,
  type LucideIcon,
  Palette,
  Shield,
  Smartphone,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { getClusterStyle } from "@/features/interest-groups/lib/cluster";
import { cn } from "@/lib/utils";
import type { LearningCircle } from "../schemas";
import {
  CircleAction,
  CircleMembers,
  useCircleMembership,
} from "./circle-parts";

/** Icon by a word in the interest group's name. */
const TOPIC_ICONS: Record<string, LucideIcon> = {
  cloud: Cloud,
  devops: Cloud,
  web: Code2,
  product: BarChart3,
  design: Palette,
  ui: Palette,
  mobile: Smartphone,
  ai: Cpu,
  cyber: Shield,
  data: Database,
  iot: Blocks,
};

function getTopicIcon(ig: string): LucideIcon {
  const words = ig.toLowerCase().split(/[^a-z]+/);
  const topic = Object.keys(TOPIC_ICONS).find((key) => words.includes(key));
  return topic ? TOPIC_ICONS[topic] : Users;
}

interface CircleCardProps {
  circle: LearningCircle;
  /** Cluster of the circle's interest group; the chip stays neutral without it. */
  cluster?: string | null;
  /** For lists of the user's own circles. See CircleAction. */
  hideJoin?: boolean;
  /**
   * For lists of one interest group's circles: no topic icon, and the chip
   * says Joined or Pending where that applies, since the group never differs.
   */
  isSingleGroup?: boolean;
}

export function CircleCard({
  circle,
  cluster,
  hideJoin = false,
  isSingleGroup = false,
}: CircleCardProps) {
  const TopicIcon = getTopicIcon(circle.ig);
  const clusterStyle = getClusterStyle(cluster);
  const membership = useCircleMembership({ circle, hideJoin });

  return (
    <article className="relative flex h-full flex-col items-start gap-3 rounded-2xl border border-border bg-card p-4 transition-colors focus-within:border-brand-blue hover:border-brand-blue/50">
      <div className="flex w-full items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {!isSingleGroup && (
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
              <TopicIcon className="size-5" aria-hidden="true" />
            </div>
          )}
          <h2 className="min-w-0 text-base font-semibold leading-snug text-foreground wrap-anywhere">
            <Link
              href={`/dashboard/learning-circle/${circle.id}`}
              className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
            >
              {circle.title}
            </Link>
          </h2>
        </div>
        {isSingleGroup && membership !== "none" ? (
          <Badge
            variant={membership === "joined" ? "success" : "warning"}
            className="shrink-0"
          >
            {membership === "joined" ? "Joined" : "Pending"}
          </Badge>
        ) : (
          <Badge
            variant="secondary"
            title={circle.ig}
            className={cn(
              "max-w-2/5 shrink-0 gap-1.5",
              clusterStyle?.chipClass,
            )}
          >
            {clusterStyle && (
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 shrink-0 rounded-full",
                  clusterStyle.dotClass,
                )}
              />
            )}
            <span className="truncate">{circle.ig}</span>
          </Badge>
        )}
      </div>

      {circle.org && (
        <p className="text-sm text-muted-foreground wrap-anywhere">
          {circle.org}
        </p>
      )}

      <CircleMembers circle={circle} />

      {/* Above the title link, which covers the card. */}
      <div className="relative z-10 mt-auto pt-1">
        <CircleAction circle={circle} hideJoin={hideJoin} />
      </div>
    </article>
  );
}
