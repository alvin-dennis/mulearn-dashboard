import { Lock, Users } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import type { CompanyTalentPool } from "../../schemas/home.schema";

type Props = {
  talentPool?: CompanyTalentPool;
  isLoading: boolean;
  error?: unknown;
  onRetry?: () => void;
  isVerified?: boolean;
};

const LEVEL_COLORS = [
  "var(--muted-foreground)",
  "var(--chart-2)",
  "var(--chart-1)",
  "var(--chart-4)",
  "var(--success)",
];

export function TalentPoolCard({
  talentPool,
  isLoading,
  error,
  onRetry,
  isVerified = true,
}: Props) {
  const topIgs = talentPool?.top_interest_groups.slice(0, 4) ?? [];
  const totalLearners = talentPool?.total_learners ?? 0;
  const maxCount = topIgs[0]?.learner_count ?? 1;

  return (
    <Card
      className={`rounded-2xl border bg-card shadow-sm relative ${!isVerified ? "opacity-70 pointer-events-none" : ""}`}
    >
      <CardHeader className="flex-row items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-success/10">
            <Users className="size-4 text-success" />
          </div>
          <CardTitle className="flex items-center gap-1.5 text-base font-bold text-foreground">
            {!isVerified && <Lock className="size-4" />}
            Talent Pool
          </CardTitle>
        </div>
        {!isVerified && (
          <span className="inline-flex items-center rounded-full bg-muted px-2 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Locked
          </span>
        )}
      </CardHeader>
      <CardContent className="px-5 pb-5 pt-0">
        {!isVerified ? (
          <div className="py-10 text-center">
            <p className="text-sm text-muted-foreground">
              Available after company verification.
            </p>
          </div>
        ) : error ? (
          <QueryErrorState
            title="Couldn't load the talent pool"
            error={error}
            onRetry={onRetry}
          />
        ) : (
          <>
            <p className="mb-5 text-xs text-muted-foreground">
              {totalLearners > 0
                ? `${totalLearners.toLocaleString()} µLearn verified learners`
                : "µLearn verified learners network"}
            </p>

            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Top Interest Groups
            </p>
            {isLoading ? (
              <div className="space-y-3">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-5 w-full rounded-lg" />
                ))}
              </div>
            ) : topIgs.length === 0 ? (
              <StateDisplay
                variant="no-results"
                size="sm"
                titleAs="h3"
                className="py-4"
                title="No groups to show yet"
                description="The groups with the most learners are listed here."
                action={
                  <Button asChild variant="outline" size="sm">
                    <Link href="/dashboard/talent-pool">Browse talent</Link>
                  </Button>
                }
              />
            ) : (
              <div className="space-y-3">
                {topIgs.map((ig, idx) => {
                  const pct = Math.round((ig.learner_count / maxCount) * 100);
                  return (
                    <div key={ig.ig_id} className="flex items-center gap-3">
                      <span className="w-32 shrink-0 truncate text-xs font-medium text-foreground">
                        {ig.name}
                      </span>
                      <div className="flex-1 overflow-hidden rounded-full bg-muted h-2">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            backgroundColor:
                              LEVEL_COLORS[idx % LEVEL_COLORS.length],
                          }}
                        />
                      </div>
                      <span className="w-10 shrink-0 text-right text-xs text-muted-foreground">
                        {ig.learner_count.toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
