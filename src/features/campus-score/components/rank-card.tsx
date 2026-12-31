"use client";

import { CircleCheck, type LucideIcon, Star, Trophy, Zap } from "lucide-react";
import Link from "next/link";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { useCampusOverview } from "@/features/campus-manage";
import { useCampusScoreRow } from "@/features/leaderboard";
import { cn } from "@/lib/utils";
import { TYPE_INFO } from "../lib/labels";
import { SUBMISSION_TYPES } from "../schemas";
import { TYPE_ICONS } from "./type-tile";

const STAT_GRID = "grid grid-cols-2 gap-3 xl:grid-cols-4";

interface Stat {
  label: string;
  value: string;
  detail: React.ReactNode;
  icon: LucideIcon;
  colour: string;
}

export function RankCard() {
  const overview = useCampusOverview();
  const campus = overview.data;
  const row = useCampusScoreRow({
    id: campus?.orgId,
    // The overview gives "-" for a campus without a code.
    search:
      (campus?.campusCode !== "-" && campus?.campusCode) || campus?.collegeName,
  });

  if (overview.isLoading || row.isLoading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className={STAT_GRID}>
          {SUBMISSION_TYPES.map((type) => (
            <Skeleton key={type} className="h-32 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-20 rounded-3xl" />
      </div>
    );
  }
  const failed = overview.isError ? overview : row.isError ? row : null;
  if (failed) {
    return (
      <QueryErrorState
        title="Couldn't load your campus's rank"
        error={failed.error}
        onRetry={() => failed.refetch()}
      />
    );
  }
  if (!row.isSuccess) return null;

  const leaderboardLink = (
    <Link
      href="/dashboard/leaderboard?category=campus-score"
      className="font-semibold text-brand-blue hover:underline"
    >
      See the full leaderboard
    </Link>
  );
  const score = row.data;
  if (!score) {
    return (
      <StateDisplay
        variant="no-results"
        size="sm"
        className="rounded-2xl border border-border bg-card py-6"
        title="Your campus isn't on the board yet"
        description="Approved work earns points."
        action={leaderboardLink}
      />
    );
  }

  const stats: Stat[] = [
    {
      label: "Rank",
      value: `#${score.rank}`,
      detail: leaderboardLink,
      icon: Trophy,
      colour: "bg-warning/10 text-warning",
    },
    {
      label: "Campus Score",
      value: score.total_score.toLocaleString(),
      detail: campus?.collegeName,
      icon: Star,
      colour: "bg-brand-blue/10 text-brand-blue",
    },
    {
      label: "From student karma",
      value: score.karma_score.toLocaleString(),
      detail: "Grows as students earn",
      icon: Zap,
      colour: "bg-brand-purple/10 text-brand-purple",
    },
    {
      label: "From campus work",
      value: score.campus_points.toLocaleString(),
      detail: "Approved submissions",
      icon: CircleCheck,
      colour: "bg-success/10 text-success",
    },
  ];
  const approved = {
    LC: { count: score.lc_count, label: "learning circles" },
    MUMENT: { count: score.mument_count, label: "Muments" },
    IP: { count: score.ip_count, label: "impact projects" },
    CVP: { count: score.cvp_count, label: "volunteer tasks" },
  };

  return (
    <div className="space-y-4">
      <dl className={STAT_GRID}>
        {stats.map(({ label, value, detail, icon: Icon, colour }) => (
          <div
            key={label}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row-reverse sm:justify-between"
          >
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl",
                colour,
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="font-display text-2xl font-bold text-foreground">
                {value}
              </dd>
              <dd className="text-xs text-muted-foreground">{detail}</dd>
            </div>
          </div>
        ))}
      </dl>

      <section
        aria-label="Approved so far"
        className="@container rounded-3xl bg-brand-blue p-5 text-on-brand"
      >
        <div className="flex flex-col gap-4 @4xl:flex-row @4xl:items-center">
          <h2 className="font-display text-lg leading-tight font-bold @4xl:w-24">
            Approved so far
          </h2>
          <ul className="grid flex-1 grid-cols-2 gap-4 @3xl:grid-cols-4">
            {SUBMISSION_TYPES.map((type) => {
              const Icon = TYPE_ICONS[type];
              return (
                <li key={type} className="flex min-w-0 items-center gap-2.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-on-brand/20">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 text-sm leading-tight">
                    <p>
                      <strong className="font-display text-xl">
                        {approved[type].count.toLocaleString()}
                      </strong>{" "}
                      {approved[type].label}
                    </p>
                    <p className="text-xs">
                      {TYPE_INFO[type].points} points each
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}
