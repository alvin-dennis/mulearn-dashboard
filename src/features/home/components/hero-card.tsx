import Link from "next/link";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import type { LearnerNextMeeting } from "../schemas";
import type { HomeStatsPanelProps } from "./home-stats-panel";
import { HomeStatsPanel } from "./home-stats-panel";
import { NextMeetingCard } from "./next-meeting-card";

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12) return "Good morning,";
  if (hour >= 12 && hour < 17) return "Good afternoon,";
  return "Good evening,";
}

type HeroCardProps = {
  name: string;
  nextMeeting?: LearnerNextMeeting;
  /** The stats and the next meeting come from the same request. */
  statsError?: unknown;
  onRetryStats: () => void;
} & HomeStatsPanelProps;

/** Today's board: the greeting, the next meeting and the learner's numbers. */
export function HeroCard({
  name,
  nextMeeting,
  statsError,
  onRetryStats,
  ...statsProps
}: HeroCardProps) {
  return (
    <section
      aria-label="Today"
      className="overflow-hidden rounded-3xl bg-linear-to-br from-[color-mix(in_oklab,var(--brand-blue)_75%,var(--overlay))] to-brand-blue text-on-brand"
    >
      <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:p-7">
        <div className="flex flex-col items-start justify-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-on-brand/20 px-3 py-1 text-xs font-semibold">
            <span className="size-1.5 rounded-full bg-on-brand" />
            Active learner
          </span>
          <h1 className="text-3xl leading-tight font-bold tracking-tight wrap-anywhere lg:text-4xl">
            {getGreeting()} {name}.
          </h1>
          <p className="text-sm">
            Keep learning and earning karma to level up your profile.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button asChild variant="inverted">
              <Link href="/dashboard/mujourney">Continue learning</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-on-brand text-on-brand hover:bg-on-brand hover:text-ring focus-visible:ring-on-brand/60"
            >
              <Link href="/dashboard/learning-circle">
                Explore Learning Circles
              </Link>
            </Button>
          </div>
        </div>
        {statsError ? (
          <div className="rounded-2xl bg-card text-foreground">
            <QueryErrorState
              title="Couldn't load your stats"
              error={statsError}
              onRetry={onRetryStats}
            />
          </div>
        ) : (
          <NextMeetingCard meeting={nextMeeting} />
        )}
      </div>

      {!statsError && (
        <div className="bg-overlay/15 px-4 py-4 sm:px-6 lg:px-7">
          <HomeStatsPanel {...statsProps} />
        </div>
      )}
    </section>
  );
}
