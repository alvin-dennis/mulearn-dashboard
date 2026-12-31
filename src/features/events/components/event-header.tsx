import { Star } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { RemoteImage } from "@/components/ui/remote-image";
import { getClusterStyle } from "@/features/interest-groups/lib/cluster";
import { cn } from "@/lib/utils";
import { formatEventDateRange, formatEventTime } from "../hooks";
import {
  formatScopeLabel,
  formatTypeLabel,
  getEventCluster,
  getEventPhase,
} from "../lib/event-display";
import type { EventDetail } from "../types";

/** Online events have no place, so nothing is said about one. */
function getPlace({ venue }: EventDetail): string {
  if (venue.type === "online") return "Online";
  if (venue.type === "hybrid") {
    return venue.city ? `Hybrid, ${venue.city}` : "Hybrid";
  }
  return venue.city ? `In-Person, ${venue.city}` : "In-Person, Location TBA";
}

function PhaseBadge({ event }: { event: EventDetail }) {
  if (event.status === "cancelled") {
    return <Badge variant="destructive">Cancelled</Badge>;
  }
  const phase = getEventPhase(event);
  if (phase === "upcoming") return <Badge>Upcoming</Badge>;
  if (phase === "live") return <Badge variant="warning">Happening Now</Badge>;
  return <Badge variant="secondary">Event Ended</Badge>;
}

interface EventHeaderProps {
  event: EventDetail;
  action?: ReactNode;
  /** Replaces the upcoming/live/ended badge. */
  status?: ReactNode;
}

/** Banner, title, when and where, and chips: the top of both event pages. */
export function EventHeader({ event, action, status }: EventHeaderProps) {
  const typeLabel = event.category_name || event.event_type;
  const cluster = getClusterStyle(getEventCluster(event));

  return (
    <header className="space-y-4">
      {event.banner_image && (
        <div className="relative aspect-5/2 w-full overflow-hidden rounded-3xl bg-muted md:aspect-4/1">
          <RemoteImage
            src={event.banner_image}
            alt=""
            fill
            sizes="(min-width: 1280px) 1200px, 100vw"
            quality={90}
            priority
            className="object-cover"
          />
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h1 className="text-2xl font-bold text-foreground wrap-anywhere md:text-3xl">
            {event.title}
          </h1>
          <p className="text-sm text-muted-foreground wrap-anywhere">
            {formatEventDateRange(event.start_datetime, event.end_datetime)} ·{" "}
            {formatEventTime(event.start_datetime)} onwards · {getPlace(event)}{" "}
            · {formatScopeLabel(event.scope)}
          </p>
        </div>
        {action && <div className="flex flex-wrap gap-2">{action}</div>}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {status ?? <PhaseBadge event={event} />}
        {event.is_featured && (
          <Badge variant="warning" className="gap-1">
            <Star className="size-3" aria-hidden="true" /> Featured
          </Badge>
        )}
        {typeLabel && (
          <Badge variant="secondary">{formatTypeLabel(typeLabel)}</Badge>
        )}
        {cluster && (
          <Badge
            variant="secondary"
            className={cn("gap-1.5", cluster.chipClass)}
          >
            <span
              aria-hidden="true"
              className={cn("size-1.5 rounded-full", cluster.dotClass)}
            />
            {cluster.label}
          </Badge>
        )}
        {event.tags?.map((tag) => (
          <Badge key={tag} variant="secondary">
            {tag}
          </Badge>
        ))}
      </div>
    </header>
  );
}
