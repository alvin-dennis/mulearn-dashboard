import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import type { EventListItem } from "../types";
import { EventCard } from "./event-card";

const GRID_CLASS =
  "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4";

const SKELETON_KEYS = ["a", "b", "c", "d", "e", "f", "g", "h"];

/** Placeholder cards in the shape of the real ones. */
export function EventsGridSkeleton() {
  return (
    <div className={GRID_CLASS}>
      {SKELETON_KEYS.map((key) => (
        <div
          key={key}
          className="overflow-hidden rounded-2xl border border-border bg-card"
        >
          <Skeleton className="aspect-4/5 w-full rounded-none" />
          <div className="space-y-2 p-3 sm:p-4">
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-9 w-32 max-w-full rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

interface EventsGridProps {
  events: EventListItem[];
  isManageView?: boolean;
  /** Where the cards link to, without the event id: "/dashboard/events". */
  basePath: string;
  onCreateEvent?: () => void;
  /** Set while a search or filter is on, so an empty list can offer a reset. */
  onClearFilters?: () => void;
}

export function EventsGrid({
  events,
  isManageView,
  basePath,
  onCreateEvent,
  onClearFilters,
}: EventsGridProps) {
  if (events.length === 0) {
    return onClearFilters ? (
      <StateDisplay
        variant="no-results"
        action={
          <Button variant="outline" onClick={onClearFilters}>
            Clear filters
          </Button>
        }
      />
    ) : (
      <StateDisplay
        variant="no-events"
        action={
          onCreateEvent && <Button onClick={onCreateEvent}>Create Event</Button>
        }
      />
    );
  }

  return (
    <div className={GRID_CLASS}>
      {events.map((event) => (
        <EventCard
          key={event.id}
          event={event}
          isManageView={isManageView}
          href={`${basePath}/${event.id}`}
        />
      ))}
    </div>
  );
}
