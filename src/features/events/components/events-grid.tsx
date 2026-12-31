import { Button } from "@/components/ui/button";
import { StateDisplay } from "@/components/ui/state-display";
import type { EventListItem } from "../types";
import { EventCard } from "./event-card";

interface EventsGridProps {
  events: EventListItem[];
  isManageView?: boolean;
  /** Where the cards link to, without the event id: "/dashboard/events". */
  basePath: string;
  onCreateEvent?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function EventsGrid({
  events,
  isManageView,
  basePath,
  onCreateEvent,
  emptyTitle,
  emptyDescription,
}: EventsGridProps) {
  if (events.length === 0) {
    return (
      <StateDisplay
        variant={isManageView ? "no-events" : "no-results"}
        className="rounded-2xl border border-border bg-card"
        title={emptyTitle ?? (isManageView ? "No events yet" : undefined)}
        description={
          emptyDescription ??
          (isManageView
            ? "Create your first event to get your dashboard rolling."
            : undefined)
        }
        action={
          isManageView && onCreateEvent ? (
            <Button onClick={onCreateEvent}>Create Event</Button>
          ) : null
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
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
