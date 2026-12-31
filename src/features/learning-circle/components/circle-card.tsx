/**
 * Circle Card Component
 *
 * 📍 src/features/learning-circle/components/circle-card.tsx
 *
 * Plain card. The interest group chip takes its cluster's colour; everything
 * else is neutral. The title link covers the whole card.
 */

"use client";

import {
  ArrowRight,
  BarChart3,
  Blocks,
  Clock,
  Cloud,
  Code2,
  Cpu,
  Database,
  Loader2,
  type LucideIcon,
  Palette,
  Shield,
  Smartphone,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RemoteImage } from "@/components/ui/remote-image";
import { getClusterStyle } from "@/features/interest-groups/lib/cluster";
import { cn } from "@/lib/utils";
import { useIsCirclePendingJoin, useJoinCircle } from "../hooks";
import type { LearningCircle, MemberInfo } from "../schemas";

/** Icon by a word in the interest group's name. */
const TOPIC_ICONS: Record<string, LucideIcon> = {
  cloud: Cloud,
  devops: Cloud,
  web: Code2,
  product: BarChart3,
  design: Palette,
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

const MAX_AVATARS = 4;

function StackedAvatars({ members }: { members: MemberInfo[] }) {
  if (members.length === 0) return null;
  return (
    <div className="flex shrink-0 -space-x-1.5" aria-hidden="true">
      {members.slice(0, MAX_AVATARS).map((member) => (
        <div
          key={member.id}
          className="relative flex size-7 items-center justify-center overflow-hidden rounded-full border-2 border-card bg-muted text-xs font-semibold text-muted-foreground"
        >
          <RemoteImage
            src={member.profile_pic}
            alt=""
            fill
            sizes="28px"
            className="object-cover"
            fallback={member.full_name.charAt(0).toUpperCase()}
          />
        </div>
      ))}
    </div>
  );
}

interface CircleCardProps {
  circle: LearningCircle;
  /** Cluster of the circle's interest group; the chip stays neutral without it. */
  cluster?: string | null;
  /**
   * Force-hide the Join button regardless of the circle's `is_joined` /
   * `is_creator` flags. Use this when the card is rendered from a list that
   * is *already* scoped to the current user's own circles (e.g. the "My
   * Circles" filter, backed by the user-circles endpoint) — that endpoint
   * doesn't reliably echo back `is_joined`/`is_creator` per item, so
   * membership must be inferred from which list the card came from instead.
   */
  hideJoin?: boolean;
}

export function CircleCard({
  circle,
  cluster,
  hideJoin = false,
}: CircleCardProps) {
  const TopicIcon = getTopicIcon(circle.ig);
  const clusterStyle = getClusterStyle(cluster);
  const joinCircle = useJoinCircle();
  const isPendingJoinHook = useIsCirclePendingJoin(circle.id);

  const statusStr = (circle.status || "").toLowerCase();
  const isJoined =
    statusStr === "joined" ||
    statusStr === "lead" ||
    statusStr === "owner" ||
    circle.is_joined ||
    circle.is_creator;
  const isPendingJoin =
    !isJoined && (statusStr === "pending" || isPendingJoinHook);
  const canJoin = !hideJoin && !isJoined && !isPendingJoin;

  const memberCount = circle.total_members || circle.attendees?.length || 0;

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-border bg-card p-4 transition-colors focus-within:border-brand-blue hover:border-brand-blue/50">
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
          <TopicIcon className="size-5" aria-hidden="true" />
        </div>
        <h2 className="min-w-0 text-base font-semibold leading-snug text-foreground wrap-anywhere">
          <Link
            href={`/dashboard/learning-circle/${circle.id}`}
            className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            {circle.title}
          </Link>
        </h2>
      </div>

      {circle.org && (
        <p className="mt-3 text-sm text-muted-foreground">{circle.org}</p>
      )}

      <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
        <StackedAvatars members={circle.member_info ?? []} />
        {memberCount} {memberCount === 1 ? "member" : "members"}
      </div>

      <Badge
        variant="secondary"
        className={cn("mt-3 max-w-full gap-1.5", clusterStyle?.chipClass)}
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

      <div className="mt-auto pt-4">
        {isPendingJoin ? (
          <Badge variant="warning">
            <Clock />
            Requested
          </Badge>
        ) : canJoin ? (
          <div className="relative z-10 w-fit">
            <Button
              size="sm"
              onClick={() => joinCircle.mutate(circle.id)}
              disabled={joinCircle.isPending}
              aria-label={`Join ${circle.title}`}
            >
              {joinCircle.isPending && <Loader2 className="animate-spin" />}
              Join
            </Button>
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="flex h-8 items-center gap-1 text-sm font-medium text-brand-blue"
          >
            Open circle
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </div>
        )}
      </div>
    </article>
  );
}
