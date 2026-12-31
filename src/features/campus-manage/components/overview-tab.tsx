"use client";

import { format, isValid, parseISO } from "date-fns";
import {
  useCampusOverview,
  useEventDistribution,
  useKarmaByCluster,
} from "../hooks";
import { formatClusterLabel } from "../lib/labels";
import { ChartCard } from "@/features/shared";
import { StudentLevelsCard } from "./student-levels-card";

/** Dates become "Thu 24 Dec"; other labels, such as "7D", stay as they are. */
const formatTrendLabel = (label: string) => {
  const date = parseISO(label);
  return /^\d{4}-/.test(label) && isValid(date)
    ? format(date, "EEE d MMM")
    : label;
};

export function OverviewTab() {
  const overview = useCampusOverview();
  const clusters = useKarmaByCluster(overview.data?.orgId);
  const events = useEventDistribution();

  const trend = overview.data?.trend;
  const eventTotal =
    events.data?.reduce((total, { count }) => total + count, 0) ?? 0;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <div className="min-w-0 space-y-4">
        <ChartCard
          title="Karma Trend"
          description="Weekly karma activity over time"
          items={
            trend &&
            (trend.some((point) => point.value > 0)
              ? trend.map(({ label, value }) => ({
                  key: label,
                  label: formatTrendLabel(label),
                  value,
                }))
              : [])
          }
          error={overview.error}
          onRetry={() => overview.refetch()}
          emptyTitle="No karma earned this week"
          emptyDescription="The trend fills in as members finish tasks."
        />
        <ChartCard
          title="Karma by Cluster"
          description="Cluster-wise karma contribution"
          items={clusters.data?.map(({ cluster, karma, memberCount }) => ({
            key: cluster,
            label: formatClusterLabel(cluster),
            detail: `${memberCount.toLocaleString()} ${memberCount === 1 ? "member" : "members"}`,
            value: karma,
          }))}
          error={clusters.error ?? overview.error}
          onRetry={() =>
            overview.data ? clusters.refetch() : overview.refetch()
          }
          emptyTitle="No cluster data yet"
          emptyDescription="Clusters show up once members join interest groups."
        />
      </div>
      <div className="min-w-0 space-y-4">
        <StudentLevelsCard />
        <ChartCard
          title="Events by Tag"
          description={
            eventTotal > 0
              ? `${eventTotal.toLocaleString()} in total, by tag`
              : "How your campus events are tagged"
          }
          items={events.data?.map(({ tag, count }) => ({
            key: tag,
            label: tag,
            detail: `${Math.round((count / eventTotal) * 100) || 0}% of total`,
            value: count,
          }))}
          error={events.error}
          onRetry={() => events.refetch()}
          emptyTitle="No tags recorded"
          emptyDescription="Tags show up once your campus has events."
        />
      </div>
    </div>
  );
}
