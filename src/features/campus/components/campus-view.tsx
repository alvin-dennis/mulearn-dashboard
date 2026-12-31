"use client";

import {
  Facebook,
  Github,
  Globe,
  Instagram,
  Link2,
  Linkedin,
  MessageSquare,
  Share2,
  Twitter,
  Youtube,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  isNotFoundError,
  QueryErrorState,
} from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { useCampusInfo, useWeeklyKarma } from "../hooks";
import type { CampusDashboardProps, CampusInfo } from "../types";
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

const COLUMNS = "grid items-start gap-4 lg:grid-cols-[2fr_1fr]";

function CampusSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <Skeleton className="h-52 w-full rounded-3xl" />
      <Skeleton className="h-36 w-full rounded-3xl" />
      <div className={COLUMNS}>
        <div className="space-y-4">
          <Skeleton className="h-80 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

function CampusHeader({ info }: { info: CampusInfo }) {
  const name = info.college_name;
  const split = name.lastIndexOf(" ") + 1;
  const links = info.social_links ?? [];

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  return (
    <header className="flex items-center justify-between gap-6 rounded-3xl bg-brand-blue/10 p-5 sm:p-7">
      <div className="min-w-0 flex-1 space-y-4">
        <h1 className="font-display text-3xl font-bold text-foreground wrap-anywhere sm:text-4xl">
          {name.slice(0, split)}
          <span className="text-brand-blue">{name.slice(split)}</span>
        </h1>
        <div className="flex flex-wrap gap-2">
          <Badge>{info.campus_code}</Badge>
          <Badge variant="outline" className="bg-card">
            {info.campus_zone}
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={copyLink}>
            <Share2 /> Share
          </Button>
          {links.length > 0 && (
            <ul
              aria-label="Connect with Campus"
              className="flex flex-wrap gap-2"
            >
              {links.map((link) => {
                const platform = SOCIAL_PLATFORMS.find(
                  ({ id }) => id === link.platform.toLowerCase(),
                );
                const Icon = platform?.icon ?? Link2;
                const label = platform?.label ?? link.platform;
                return (
                  <li key={link.id}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={label}
                      aria-label={`${label} (opens in a new tab)`}
                      className="flex size-10 items-center justify-center rounded-full bg-card text-brand-blue outline-none transition-colors hover:bg-brand-blue hover:text-on-brand focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
      <Image
        src="/images/illustrations/college-campus.svg"
        alt=""
        width={500}
        height={500}
        className="hidden h-auto w-48 shrink-0 md:block"
      />
    </header>
  );
}

export const CampusView = ({ id }: CampusDashboardProps) => {
  const { data: info, isLoading, error, refetch } = useCampusInfo(id);
  const weekly = useWeeklyKarma(id);

  const back = <BackLink href="/dashboard/search">Search</BackLink>;

  if (!info) {
    return (
      <div className="space-y-4">
        {back}
        {isLoading ? (
          <CampusSkeleton />
        ) : error && !isNotFoundError(error) ? (
          <QueryErrorState
            title="We couldn't load this campus"
            error={error}
            onRetry={() => refetch()}
          />
        ) : (
          <StateDisplay
            variant="not-found"
            titleAs="h1"
            title="Campus not found"
            description="It may have been merged or renamed."
            action={
              <Button asChild>
                <Link href="/dashboard/search">Search campuses</Link>
              </Button>
            }
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {back}
      <CampusHeader info={info} />
      <StatsCards info={info} />

      <div className={COLUMNS}>
        <div className="min-w-0 space-y-4">
          {weekly.data ? (
            <WeeklyKarmaCard data={weekly.data} />
          ) : weekly.isError ? (
            <QueryErrorState
              title="Couldn't load the karma trend"
              error={weekly.error}
              onRetry={() => weekly.refetch()}
            />
          ) : (
            <Skeleton className="h-80 w-full rounded-2xl" />
          )}
          <TopLeaderboardCard entries={info.top_10_campus_leaderboard} />
          <KarmaByClusterCard clusters={info.karma_by_cluster} />
        </div>
        <div className="min-w-0 space-y-4">
          <CampusLeadCard lead={info.campus_lead} />
          <ExecomCard execom={info.execom} />
          <ActiveIgChaptersCard chapters={info.active_ig_chapters} />
        </div>
      </div>
    </div>
  );
};
