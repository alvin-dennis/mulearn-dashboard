"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { RemoteImage } from "@/components/ui/remote-image";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { useCampusEvents } from "@/features/campus-manage/hooks";
import { formatShortDate } from "@/lib/datetime";
import { HomeCard } from "../home-card";

/** The campus's soonest event that hasn't finished. */
export function NextEventCard() {
  const { data, isLoading, error, refetch } = useCampusEvents({
    page: 1,
    status: "",
    type: "",
    date: "",
  });
  const now = Date.now();
  const event = (data?.items ?? [])
    .filter(
      ({ status, date, endDate }) =>
        ["published", "ongoing"].includes(status.toLowerCase()) &&
        new Date(endDate || date).getTime() >= now,
    )
    .sort((a, b) => a.date.localeCompare(b.date))[0];

  return (
    <HomeCard title="Next event">
      {isLoading ? (
        <Skeleton className="h-80 w-full rounded-2xl" />
      ) : event ? (
        <div className="overflow-hidden rounded-2xl border border-border">
          <div className="relative aspect-4/5 bg-muted">
            <RemoteImage
              src={event.coverImage ?? "/images/fallback.webp"}
              alt=""
              fill
              sizes="(min-width: 1024px) 288px, 100vw"
              className="object-cover"
            />
          </div>
          <div className="space-y-2 p-4">
            <h3 className="font-semibold text-foreground wrap-anywhere">
              {event.title}
            </h3>
            <p className="text-xs text-muted-foreground">
              {formatShortDate(event.date)} ·{" "}
              <span className="capitalize">
                {event.venueCity && event.venueCity !== "-"
                  ? event.venueCity
                  : event.venueType}
              </span>
            </p>
            <p className="text-xs text-muted-foreground">
              {event.interestCount.toLocaleString()} interested
            </p>
            <Button asChild variant="outline" size="sm">
              <Link
                href={`/dashboard/events/${event.id}`}
                aria-label={`Open ${event.title}`}
              >
                Open
              </Link>
            </Button>
          </div>
        </div>
      ) : error && !data ? (
        <QueryErrorState
          title="Couldn't load your next event"
          error={error}
          onRetry={() => refetch()}
        />
      ) : (
        <StateDisplay
          variant="no-events"
          size="sm"
          titleAs="h3"
          className="py-4"
          title="No upcoming events"
          description="Your campus's next event shows up here."
          action={
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/manage-events">Create Event</Link>
            </Button>
          }
        />
      )}
    </HomeCard>
  );
}
