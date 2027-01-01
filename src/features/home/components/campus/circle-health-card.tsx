import Link from "next/link";
import { useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import type { CampusCircleHealthItem } from "../../schemas/home.schema";
import { HomeCard } from "../home-card";

type CircleHealthCardProps = {
  items?: CampusCircleHealthItem[];
  isLoading?: boolean;
};

const STATUSES = [
  {
    key: "active",
    label: "Active",
    variant: "success",
    track: "stroke-success/15",
    stroke: "stroke-success",
  },
  {
    key: "slow",
    label: "Slow",
    variant: "warning",
    track: "stroke-warning/15",
    stroke: "stroke-warning",
  },
  {
    key: "inactive",
    label: "Inactive",
    variant: "destructive",
    track: "stroke-destructive/15",
    stroke: "stroke-destructive",
  },
] as const;

const PAGE_SIZE = 4;
const RADIUS = 24;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function Ring({
  count,
  total,
  track,
  stroke,
}: {
  count: number;
  total: number;
  track: string;
  stroke: string;
}) {
  return (
    <span className="relative flex size-14 shrink-0 items-center justify-center">
      <svg
        viewBox="0 0 56 56"
        className="absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="28"
          cy="28"
          r={RADIUS}
          fill="none"
          strokeWidth="5"
          className={track}
        />
        <circle
          cx="28"
          cy="28"
          r={RADIUS}
          fill="none"
          strokeWidth="5"
          strokeDasharray={`${(count / total) * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
          className={stroke}
        />
      </svg>
      <span className="text-xs font-bold text-foreground tabular-nums">
        {count}/{total}
      </span>
    </span>
  );
}

export function CircleHealthCard({ items, isLoading }: CircleHealthCardProps) {
  const [page, setPage] = useState(1);
  const shown = (items ?? []).slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <HomeCard title="Circle Health">
      {isLoading ? (
        <div className="flex flex-wrap gap-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="size-14 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-16 rounded-full" />
                <Skeleton className="h-3 w-24 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : !items || items.length === 0 ? (
        <StateDisplay
          variant="no-results"
          size="sm"
          titleAs="h3"
          className="py-4"
          title="No learning circles yet"
          description="Circles started on your campus show up here with how active they are."
          action={
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/learning-circle">Open circles</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          <ul className="flex flex-wrap gap-x-6 gap-y-3">
            {STATUSES.map(({ key, label, track, stroke }) => {
              const count = items.filter((item) => item.status === key).length;
              return (
                <li key={key} className="flex items-center gap-3">
                  <Ring
                    count={count}
                    total={items.length}
                    track={track}
                    stroke={stroke}
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {count} of {items.length}{" "}
                      {items.length === 1 ? "circle" : "circles"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
          <ul className="divide-y divide-border border-t border-border">
            {shown.map((item) => {
              const status = STATUSES.find(({ key }) => key === item.status);
              return (
                <li
                  key={item.circle_id}
                  className="flex min-w-0 items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground wrap-anywhere">
                      {item.circle_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.member_count}{" "}
                      {item.member_count === 1 ? "member" : "members"} ·{" "}
                      {item.sessions_per_month}{" "}
                      {item.sessions_per_month === 1 ? "session" : "sessions"} a
                      month
                    </p>
                  </div>
                  <Badge variant={status?.variant}>{status?.label}</Badge>
                </li>
              );
            })}
          </ul>
          {items.length > PAGE_SIZE && (
            <Pagination
              currentPage={page}
              totalPages={Math.ceil(items.length / PAGE_SIZE)}
              onPageChange={setPage}
              perPage={PAGE_SIZE}
              totalCount={items.length}
            />
          )}
        </div>
      )}
    </HomeCard>
  );
}
