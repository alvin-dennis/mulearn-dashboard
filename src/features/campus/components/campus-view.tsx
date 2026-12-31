"use client";

import {
  Facebook,
  Github,
  Globe,
  Instagram,
  Link2,
  Linkedin,
  MapPin,
  MessageSquare,
  Twitter,
  Youtube,
  Zap,
} from "lucide-react";
import {
  isNotFoundError,
  QueryErrorState,
} from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { useCampusInfo, useWeeklyKarma } from "../hooks";
import type { CampusDashboardProps } from "../types";
import {
  ActiveIgChaptersCard,
  CampusLeadCard,
  ExecomCard,
  KarmaByClusterCard,
  StatsCards,
  TopLeaderboardCard,
  WeeklyKarmaCard,
} from ".";

const SOCIAL_PLATFORMS = [
  { id: "instagram", label: "Instagram", icon: Instagram },
  { id: "linkedin", label: "LinkedIn", icon: Linkedin },
  { id: "twitter", label: "Twitter", icon: Twitter },
  { id: "facebook", label: "Facebook", icon: Facebook },
  { id: "youtube", label: "YouTube", icon: Youtube },
  { id: "discord", label: "Discord", icon: MessageSquare },
  { id: "github", label: "GitHub", icon: Github },
  { id: "website", label: "Website", icon: Globe },
  { id: "other", label: "Other", icon: Link2 },
] as const;

export const CampusView = ({ id }: CampusDashboardProps) => {
  const {
    data: info,
    isLoading: isInfoLoading,
    error: infoError,
    refetch: refetchInfo,
  } = useCampusInfo(id);
  const { data: weeklyData = [], isLoading: isWeeklyLoading } =
    useWeeklyKarma(id);

  if (isInfoLoading || isWeeklyLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-36 w-full rounded-2xl" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: Skeletons don't have stable IDs
            <Skeleton key={i} className="h-32 w-full rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    );
  }

  if (infoError && !info && !isNotFoundError(infoError)) {
    return (
      <QueryErrorState
        title="We couldn't load this campus"
        error={infoError}
        onRetry={() => refetchInfo()}
      />
    );
  }

  if (!info) {
    return (
      <StateDisplay
        variant="not-found"
        titleAs="h1"
        title="Campus not found"
        description="The link may be old or mistyped."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-foreground wrap-anywhere md:text-3xl">
                {info.college_name}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 rounded-full bg-muted/80 px-3 py-1.5 text-sm text-muted-foreground border border-border">
                <MapPin className="size-4 text-brand-blue" />
                <span className="font-medium">{info.campus_zone}</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-full bg-muted/80 px-3 py-1.5 text-sm text-muted-foreground border border-border">
                <Zap className="size-4 text-warning" />
                <span className="font-medium">{info.campus_code}</span>
              </div>
            </div>
          </div>

          {/* Social Links integration */}
          {info.social_links && info.social_links.length > 0 && (
            <div className="flex flex-col gap-2.5 sm:self-start lg:self-center border-t lg:border-t-0 lg:border-l border-border pt-4 lg:pt-0 lg:pl-8">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Connect with Campus
              </span>
              <div className="flex flex-wrap gap-2">
                {info.social_links.map((link) => {
                  const platformConfig = SOCIAL_PLATFORMS.find(
                    (p) => p.id === link.platform.toLowerCase(),
                  ) || {
                    label: link.platform,
                    icon: Link2,
                  };

                  const IconComponent = platformConfig.icon;

                  return (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={platformConfig.label}
                      aria-label={platformConfig.label}
                      className="flex size-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-brand-blue/50 hover:text-brand-blue"
                    >
                      <IconComponent className="size-5" />
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <StatsCards info={info} />
        <WeeklyKarmaCard
          data={weeklyData.map((d) => ({
            date: d.date,
            value: d.value,
          }))}
        />

        {(info.campus_lead ||
          (info.execom && info.execom.length > 0) ||
          (info.active_ig_chapters && info.active_ig_chapters.length > 0)) && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex h-full flex-col gap-4">
              <CampusLeadCard lead={info.campus_lead} />
              <div className="flex-1">
                <ActiveIgChaptersCard chapters={info.active_ig_chapters} />
              </div>
            </div>
            <ExecomCard execom={info.execom} />
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <TopLeaderboardCard entries={info.top_10_campus_leaderboard} />
          <KarmaByClusterCard clusters={info.karma_by_cluster} />
        </div>
      </div>
    </div>
  );
};
