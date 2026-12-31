"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { useEventDetail } from "../hooks";
import type { EventDetailViewProps } from "../types";
import { EventAboutSection } from "./event-about-section";
import { EventDetailSkeleton } from "./event-detail-skeleton";
import { EventHeader } from "./event-header";
import { EventMobileBar } from "./event-mobile-bar";
import { EventOrganizerCard, EventPeopleCard } from "./event-people-cards";
import { EventRegistrationCard } from "./event-registration-card";
import { EventTasksSection } from "./event-tasks-section";
import { EventLocationCard, OnlineVenueCard } from "./event-venue-section";

async function copyLink() {
  try {
    await navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied");
  } catch {
    toast.error("Couldn't copy the link");
  }
}

export function EventDetailView({ eventId }: EventDetailViewProps) {
  const { data: event, isLoading, error, refetch } = useEventDetail(eventId);

  if (isLoading) return <EventDetailSkeleton />;

  if (!event) {
    return (
      <div className="space-y-5">
        <BackLink href="/dashboard/events">Events</BackLink>
        <QueryErrorState
          title="We couldn't load this event"
          error={error}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    // The bottom space keeps the phone bar off the last card.
    <div className="w-full space-y-5 pb-20 md:pb-0">
      <BackLink href="/dashboard/events">Events</BackLink>

      <EventHeader
        event={event}
        action={
          <Button variant="outline" onClick={copyLink}>
            <Share2 className="size-4" aria-hidden="true" /> Share
          </Button>
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <EventAboutSection description={event.description} />
          <OnlineVenueCard venue={event.venue} />
          <EventTasksSection tasks={event.linked_tasks} />
        </div>

        <aside className="min-w-0 space-y-4">
          <EventRegistrationCard event={event} />
          <EventOrganizerCard event={event} />
          <EventPeopleCard event={event} />
        </aside>
      </div>

      <EventLocationCard venue={event.venue} />

      <EventMobileBar event={event} />
    </div>
  );
}
