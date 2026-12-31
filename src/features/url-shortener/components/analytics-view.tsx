"use client";

import { Copy, RefreshCw } from "lucide-react";
import Link from "next/link";
import { use } from "react";
import { toast } from "sonner";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatPanel } from "@/components/ui/stat-panel";
import { StateDisplay } from "@/components/ui/state-display";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatShortDate } from "@/lib/datetime";
import { useShortUrlAnalytics } from "../hooks/use-short-urls";
import { toDailyClicks } from "../lib/click-counts";
import {
  copyShortLink,
  getShortLink,
  SHORT_LINK_HOST,
  trimProtocol,
} from "../lib/short-link";
import type { AnalyticsData } from "../schemas/shortener.schema";
import { BarsCard, CountBars, CountTable } from "./click-breakdowns";

const LIST_HREF = "/dashboard/url-shortener";

const TABS = [
  { value: "when", label: "When" },
  { value: "where", label: "Where" },
  { value: "how", label: "How" },
  { value: "ip", label: "IP addresses" },
];

function AnalyticsSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true">
      <Skeleton className="h-9 w-60 rounded-full" />
      <Skeleton className="h-28 w-full rounded-3xl" />
      <Skeleton className="h-10 w-80 max-w-full rounded-full" />
      <Skeleton className="h-72 w-full rounded-2xl" />
    </div>
  );
}

function ClickTabs({ analytics }: { analytics: AnalyticsData }) {
  const days = toDailyClicks(analytics.time_based_data.all_time);

  return (
    <Tabs defaultValue="when" className="gap-4">
      <TabsList>
        {TABS.map(({ value, label }) => (
          <TabsTrigger key={value} value={value}>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="when">
        <BarsCard
          title="Click Timeline"
          limit={7}
          isTimeline
          items={days.map(({ day, clicks }) => ({
            key: day,
            label: day,
            value: clicks,
          }))}
        />
      </TabsContent>
      <TabsContent value="where" className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <CountBars title="Countries" data={analytics.countries} />
          <CountBars title="Regions" data={analytics.region} />
        </div>
        <CountTable label="City" data={analytics.city} />
      </TabsContent>
      <TabsContent value="how" className="grid gap-4 lg:grid-cols-2">
        <CountBars title="Devices" data={analytics.devices} />
        <CountBars title="Browsers" data={analytics.browsers} />
        <CountBars title="Platforms" data={analytics.platforms} />
        <CountBars title="Sources" data={analytics.sources} />
      </TabsContent>
      <TabsContent value="ip">
        <CountTable label="IP Address" data={analytics.ip_address} />
      </TabsContent>
    </Tabs>
  );
}

function LinkAnalytics({
  analytics,
  alias,
  isRefreshing,
  onRefresh,
}: {
  analytics: AnalyticsData;
  alias: string;
  isRefreshing: boolean;
  onRefresh: () => void;
}) {
  const { title, long_url, total_clicks, created_on } = analytics;
  const count = (record: Record<string, number>) =>
    Object.keys(record).length.toLocaleString();
  const copyButton = (
    <Button onClick={() => copyShortLink(alias)}>
      <Copy className="size-4" aria-hidden="true" />
      Copy link
    </Button>
  );

  return (
    <>
      <PageHeader
        title={title || "Link Analytics"}
        description={
          <span className="line-clamp-2 wrap-anywhere" title={long_url}>
            <a
              href={getShortLink(alias)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-blue hover:underline"
            >
              {SHORT_LINK_HOST}
              {alias}
            </a>
            {long_url && (
              <>
                {" goes to "}
                <a
                  href={long_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brand-blue hover:underline"
                >
                  {trimProtocol(long_url)}
                </a>
              </>
            )}
          </span>
        }
        action={
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={onRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              {isRefreshing ? "Refreshing…" : "Refresh"}
            </Button>
            {copyButton}
          </div>
        }
      />

      <StatPanel
        label="Clicks in numbers"
        stats={[
          {
            label: "Total Clicks",
            value: total_clicks.toLocaleString(),
            detail: created_on && `Created ${formatShortDate(created_on)}`,
          },
          { label: "Countries", value: count(analytics.countries) },
          { label: "Regions", value: count(analytics.region) },
          { label: "Cities", value: count(analytics.city) },
        ]}
      />

      {total_clicks > 0 ? (
        <ClickTabs analytics={analytics} />
      ) : (
        <StateDisplay
          variant="no-results"
          title="No clicks recorded yet"
          description="Share your link to start seeing data."
          action={copyButton}
        />
      )}
    </>
  );
}

export function AnalyticsView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const {
    data: analytics,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useShortUrlAnalytics(id);

  const handleRefresh = async () => {
    const result = await refetch();
    if (result.isError) toast.error("Couldn't refresh the analytics");
    else toast.success("Analytics refreshed");
  };

  return (
    <div className="space-y-5">
      <BackLink href={LIST_HREF}>Short Links</BackLink>
      {isLoading ? (
        <AnalyticsSkeleton />
      ) : analytics?.short_url ? (
        <LinkAnalytics
          analytics={analytics}
          alias={analytics.short_url}
          isRefreshing={isFetching}
          onRefresh={handleRefresh}
        />
      ) : error ? (
        <QueryErrorState
          title="Couldn't load the analytics"
          error={error}
          onRetry={() => refetch()}
        />
      ) : (
        // A link that doesn't exist comes back as an empty result.
        <StateDisplay
          variant="no-results"
          titleAs="h1"
          title="We can't find this link"
          description="It may have been deleted."
          action={
            <Button asChild>
              <Link href={LIST_HREF}>Go to Short Links</Link>
            </Button>
          }
        />
      )}
    </div>
  );
}
