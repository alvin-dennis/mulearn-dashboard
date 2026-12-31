/**
 * Event Type Badge
 *
 * 📍 src/features/events/components/event-type-badge.tsx
 *
 * A neutral badge with an icon per event type. Colour is kept for clusters.
 */

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { EVENT_TYPE_BADGE_CONFIG } from "../constants/events.constants";
import type { EventType } from "../types";

interface EventTypeBadgeProps {
  eventType: EventType | undefined;
  className?: string;
}

export function EventTypeBadge({ eventType, className }: EventTypeBadgeProps) {
  const type = eventType ?? "others";
  const config =
    EVENT_TYPE_BADGE_CONFIG[type] ?? EVENT_TYPE_BADGE_CONFIG.others;
  const Icon = config.icon;

  return (
    <Badge variant="secondary" className={cn("gap-1 font-medium", className)}>
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}
