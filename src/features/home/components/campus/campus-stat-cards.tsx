import { Skeleton } from "@/components/ui/skeleton";
import { StatPanel } from "@/components/ui/stat-panel";
import type { CampusStatCard } from "../../schemas/home.schema";

type CampusStatCardsProps = {
  statCards?: CampusStatCard[];
  /** From the campus overview, which loads separately. */
  karma30Day?: number;
  isLoading?: boolean;
};

const formatCount = (value?: number | null) => value?.toLocaleString() ?? "–";

export function CampusStatCards({
  statCards,
  karma30Day,
  isLoading,
}: CampusStatCardsProps) {
  if (isLoading || !statCards) {
    return <Skeleton className="h-28 w-full rounded-3xl" />;
  }

  const getValue = (key: string) =>
    statCards.find((card) => card.key === key)?.value;
  const rank = getValue("rank");

  return (
    <StatPanel
      label="Campus in numbers"
      stats={[
        { label: "Campus Karma", value: formatCount(getValue("total_karma")) },
        { label: "Campus Rank", value: rank == null ? "–" : `#${rank}` },
        {
          label: "Active Circles",
          value: formatCount(getValue("active_circles")),
        },
        { label: "30-Day Karma", value: formatCount(karma30Day) },
      ]}
    />
  );
}
