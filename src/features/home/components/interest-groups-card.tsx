import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { getClusterStyle } from "@/features/interest-groups/lib/cluster";
import { cn } from "@/lib/utils";
import type { InterestGroupListItem } from "../schemas";
import { HomeCard } from "./home-card";

type InterestGroupsCardProps = {
  groups: InterestGroupListItem[];
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
};

export function InterestGroupsCard({
  groups,
  isLoading,
  error,
  onRetry,
}: InterestGroupsCardProps) {
  const visible = groups.slice(0, 6);
  return (
    <HomeCard
      title="Interest Groups"
      action={{
        label:
          groups.length > visible.length
            ? `Browse all ${groups.length}`
            : "Browse",
        href: "/dashboard/interest-groups",
      }}
    >
      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-10 w-full rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <QueryErrorState
          title="Couldn't load interest groups"
          error={error}
          onRetry={onRetry}
        />
      ) : visible.length === 0 ? (
        <StateDisplay
          variant="no-results"
          size="sm"
          titleAs="h3"
          className="py-4"
          title="No interest groups yet"
          description="Groups you can join show up here once they're set up."
        />
      ) : (
        <ul className="flex flex-1 flex-col divide-y divide-border">
          {visible.map((group, index) => (
            <li key={group.id} className="flex flex-1">
              <Link
                href={`/dashboard/interest-groups/${group.id}`}
                className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-lg py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-blue/10 text-xs font-bold tabular-nums text-brand-blue">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1 text-sm font-semibold text-foreground wrap-anywhere group-hover:text-brand-blue">
                  {group.name}
                </span>
                {group.category && (
                  <Badge
                    variant="secondary"
                    className={cn(
                      "shrink-0 border-transparent capitalize",
                      getClusterStyle(group.category)?.chipClass,
                    )}
                  >
                    {group.category}
                  </Badge>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </HomeCard>
  );
}
