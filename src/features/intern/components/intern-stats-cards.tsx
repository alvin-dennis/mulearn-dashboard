import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatPanel } from "@/components/ui/stat-panel";
import { useInternOverview, useLeaderboardMe } from "../hooks/use-intern";

const RANK_MILESTONE_MESSAGES = {
  peak: [
    "Currently at the peak!",
    "You're in first place!",
    "Number 1 and holding the line!",
  ],
  podium: [
    "You're closing in on the Podium!",
    "So close to the top 3, keep pushing!",
    "Chasing the podium spots!",
    "Nearly on the podium!",
  ],
  top10: [
    "Striking distance from the Top 10!",
    "Eyeing the Top 10. You've got this!",
    "Guard your spot, the Top 10 is next!",
    "Just a few more wins to crack the Top 10.",
  ],
  top50: [
    "Climbing fast toward the Top 50!",
    "On track for the Top 50.",
    "Leaving the competition behind!",
    "Pushing hard into the Top 50!",
  ],
};

const getRankMilestone = (rank: number | string) => {
  const r = Number(rank);

  if (Number.isNaN(r) || r <= 0) return "Actively competing in leaderboard";

  if (r === 1) {
    const pool = RANK_MILESTONE_MESSAGES.peak;
    return pool[r % pool.length];
  }

  if (r <= 3) {
    const steps = r - 1;
    const stepWord = steps === 1 ? "step" : "steps";
    const rank1Messages = [
      `Just ${steps} ${stepWord} away from the absolute peak!`,
      "Rank 1 is within your grasp!",
      "Next stop: The very top.",
      "Hot on the trail of #1",
    ];
    return rank1Messages[r % rank1Messages.length];
  }

  if (r <= 10) {
    const pool = RANK_MILESTONE_MESSAGES.podium;
    return pool[r % pool.length];
  }

  if (r <= 50) {
    const pool = RANK_MILESTONE_MESSAGES.top10;
    return pool[r % pool.length];
  }

  const pool = RANK_MILESTONE_MESSAGES.top50;
  return pool[r % pool.length];
};

export function InternStatsCards() {
  const overviewQuery = useInternOverview();
  const rankQuery = useLeaderboardMe();
  const overview = overviewQuery.data;

  if (overviewQuery.isLoading || rankQuery.isLoading) {
    return (
      <div className="@container rounded-3xl bg-brand-blue/10 p-2 sm:p-3">
        <div className="grid grid-cols-2 gap-2 sm:gap-3 @xl:grid-cols-3">
          {["karma", "rank", "tasks"].map((stat) => (
            <div
              key={stat}
              className="space-y-2 rounded-2xl bg-card p-3 last:col-span-2 sm:p-4 @xl:last:col-span-1"
            >
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-4 w-28 max-w-full" />
              <Skeleton className="h-3 w-24 max-w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!overview) {
    return (
      <QueryErrorState
        title="We couldn't load your numbers"
        error={overviewQuery.error}
        onRetry={() => overviewQuery.refetch()}
      />
    );
  }

  const userRank = rankQuery.data?.rank;

  return (
    <StatPanel
      label="Your internship in numbers"
      stats={[
        {
          label: "Intern Karma",
          value: overview.total_intern_karma.toLocaleString(),
        },
        {
          label: "Intern Rank",
          value: userRank ? `#${userRank.toLocaleString()}` : "Not ranked yet",
          detail: getRankMilestone(userRank ?? "—"),
        },
        {
          label: "Completed Tasks",
          value: overview.completed_tasks.toLocaleString(),
          detail: "Tasks completed so far",
        },
      ]}
    />
  );
}
