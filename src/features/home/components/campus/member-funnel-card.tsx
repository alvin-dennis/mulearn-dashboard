import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import type { CampusMemberFunnelData } from "../../schemas/home.schema";
import { HomeCard } from "../home-card";

// Rows on a narrow card, arrows pointing to the next stage on a wide one.
const LIST = "grid gap-2 @xl:auto-cols-fr @xl:grid-flow-col @xl:gap-0";
const ARROW =
  "@xl:rounded-none @xl:[clip-path:polygon(0_0,calc(100%-0.75rem)_0,100%_50%,calc(100%-0.75rem)_100%,0_100%,0.75rem_50%)]";

type MemberFunnelCardProps = {
  funnelData?: CampusMemberFunnelData;
  isLoading?: boolean;
};

export function MemberFunnelCard({
  funnelData,
  isLoading,
}: MemberFunnelCardProps) {
  return (
    <HomeCard title="Member Funnel">
      <p className="-mt-2 mb-3 text-sm text-muted-foreground">
        From joining to leading
      </p>
      <div className="@container">
        {isLoading ? (
          <div className={LIST}>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton
                key={i}
                className={`h-12 rounded-xl @xl:h-18 ${ARROW}`}
              />
            ))}
          </div>
        ) : !funnelData?.stages.length ? (
          <StateDisplay
            variant="no-results"
            size="sm"
            titleAs="h3"
            className="py-4"
            title="No members yet"
            description="Once students join your campus, this shows how far they get."
          />
        ) : (
          <ol className={LIST}>
            {funnelData.stages.map((stage) => (
              <li
                key={stage.key}
                className={`flex items-center justify-between gap-2 rounded-xl bg-brand-blue/10 px-4 py-3 text-brand-blue @xl:flex-col @xl:items-start @xl:justify-center @xl:gap-0 @xl:pl-6 ${ARROW}`}
              >
                <span className="text-sm font-medium">{stage.label}</span>
                <span className="font-display text-xl font-bold tabular-nums">
                  {stage.count.toLocaleString()}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </HomeCard>
  );
}
