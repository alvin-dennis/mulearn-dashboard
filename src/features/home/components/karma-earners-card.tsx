import { Zap } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { cn } from "@/lib/utils";
import { useTopPerformers } from "../hooks/use-home";
import { HomeCard } from "./home-card";

type Performer = NonNullable<
  ReturnType<typeof useTopPerformers>["data"]
>[number];

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function formatKarma(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

function performerKey(p: Performer) {
  return `${p.full_name}-${p.institution ?? "unknown"}-${p.total_karma}`;
}

function PerformerAvatar({
  performer,
  className,
}: {
  performer: Performer;
  className: string;
}) {
  return (
    <Avatar className={className}>
      <AvatarImage
        src={performer.profile_pic}
        alt=""
        className="object-cover"
      />
      <AvatarFallback className="bg-brand-blue/10 text-xs font-bold text-brand-blue">
        {initials(performer.full_name)}
      </AvatarFallback>
    </Avatar>
  );
}

function KarmaBadge({ karma }: { karma: number }) {
  return (
    <Badge variant="warning" className="shrink-0 gap-1">
      <Zap className="size-3" aria-hidden="true" />
      {formatKarma(karma)}
      <span className="sr-only">karma</span>
    </Badge>
  );
}

// First stands in the middle and tallest. The list itself stays in rank order.
const PODIUM_STEPS = [
  { order: "order-2", step: "h-18 bg-brand-blue text-on-brand" },
  { order: "order-1", step: "h-14 bg-brand-blue/10 text-brand-blue" },
  { order: "order-3", step: "h-10 bg-brand-blue/10 text-brand-blue" },
];

export function KarmaEarnersCard() {
  const { data: performers, isLoading, error, refetch } = useTopPerformers();
  return (
    <HomeCard
      title="Top Performers"
      action={{ label: "Full board", href: "/dashboard/leaderboard" }}
    >
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-44 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      ) : error && !performers ? (
        <QueryErrorState
          title="Couldn't load top performers"
          error={error}
          onRetry={() => refetch()}
        />
      ) : !performers || performers.length === 0 ? (
        <StateDisplay
          variant="no-results"
          size="sm"
          titleAs="h3"
          className="py-4"
          title="No top performers yet"
          description="The five learners with the most karma show up here."
        />
      ) : (
        <>
          <ol className="mt-auto flex items-end gap-2 text-center">
            {performers.slice(0, 3).map((p, index) => (
              <li
                key={performerKey(p)}
                className={cn(
                  "flex min-w-0 flex-1 flex-col items-center gap-1",
                  PODIUM_STEPS[index].order,
                )}
              >
                <PerformerAvatar performer={p} className="size-11" />
                <p
                  className="line-clamp-2 w-full text-sm leading-tight font-semibold text-foreground wrap-anywhere"
                  title={p.full_name}
                >
                  {p.full_name}
                </p>
                {p.institution ? (
                  <p
                    className="w-full truncate text-xs text-muted-foreground"
                    title={p.institution}
                  >
                    {p.institution}
                  </p>
                ) : null}
                <KarmaBadge karma={p.total_karma} />
                <div
                  className={cn(
                    "mt-1 flex w-full items-center justify-center rounded-t-xl font-display text-base font-bold",
                    PODIUM_STEPS[index].step,
                  )}
                >
                  {index + 1}
                </div>
              </li>
            ))}
          </ol>
          {performers.length > 3 && (
            <ol start={4} className="divide-y divide-border border-t">
              {performers.slice(3).map((p, index) => (
                <li
                  key={performerKey(p)}
                  className="flex items-center gap-2.5 py-2 last:pb-0"
                >
                  <span className="w-3 shrink-0 text-center font-display text-sm font-bold text-foreground">
                    {index + 4}
                  </span>
                  <PerformerAvatar performer={p} className="size-8" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {p.full_name}
                    </p>
                    {p.institution ? (
                      <p
                        className="truncate text-xs text-muted-foreground"
                        title={p.institution}
                      >
                        {p.institution}
                      </p>
                    ) : null}
                  </div>
                  <KarmaBadge karma={p.total_karma} />
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </HomeCard>
  );
}
