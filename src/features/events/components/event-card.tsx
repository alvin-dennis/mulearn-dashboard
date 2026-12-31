"use client";

import {
  Award,
  BookOpen,
  Briefcase,
  Code,
  Compass,
  Dribbble,
  Gamepad2,
  Globe,
  Lightbulb,
  Lock,
  type LucideIcon,
  Megaphone,
  MessagesSquare,
  Mic,
  Presentation,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { RemoteImage } from "@/components/ui/remote-image";
import { getClusterStyle } from "@/features/interest-groups/lib/cluster";
import { formatShortDate } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import { resolveEventTypeValue } from "../hooks";
import type { EventListItem, OrganizerInfo } from "../types";
import { EventStatusBadge } from "./event-status-badge";
import { InterestButton } from "./interest-button";

const EVENT_TYPE_ICONS: Record<string, LucideIcon> = {
  workshop: BookOpen,
  webinar: Globe,
  hackathon: Code,
  meetup: Users,
  competition: Trophy,
  seminar: Presentation,
  bootcamp: Sparkles,
  conference: Award,
  ideathon: Lightbulb,
  cultural_event: Gamepad2,
  sports_event: Dribbble,
  community_event: Megaphone,
  expo: Briefcase,
  networking_event: MessagesSquare,
  tech_talk: Mic,
  others: Compass,
};

/** Some events only carry the slug: "tech_talk" becomes "Tech talk". */
function formatTypeLabel(label: string): string {
  const text = label.replace(/_/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

interface EventCardProps {
  event: EventListItem;
  isManageView?: boolean;
  /** The event's page. The whole card opens it. */
  href?: string;
}

function getOrganizerName(organizer: OrganizerInfo): string {
  if (!organizer) return "µLearn";

  const type = organizer.type ?? organizer.organiser_type;

  if (type === "global_ig") {
    const igName = organizer.ig?.name ?? organizer.organiser_ig?.name;
    return igName ?? "Global IG";
  }
  if (type === "campus_ig") {
    const igName = organizer.ig?.name ?? organizer.organiser_ig?.name;
    const campusInfo = organizer.campus ?? organizer.organiser_campus;
    const campusName = campusInfo?.title ?? campusInfo?.name;

    if (igName && campusName) {
      return `${igName} @ ${campusName}`;
    }
    return organizer.campus_ig?.name ?? "Campus IG";
  }
  if (type === "campus") {
    const campusInfo = organizer.campus ?? organizer.organiser_campus;
    return campusInfo?.title ?? campusInfo?.name ?? "Campus";
  }
  if (type === "company") {
    const companyInfo = organizer.company ?? organizer.organiser_company;
    return companyInfo?.title ?? companyInfo?.name ?? "Company";
  }
  if (type === "admin") {
    return "µLearn";
  }
  return "µLearn";
}

export function EventCard({ event, isManageView, href }: EventCardProps) {
  const venueType = event.venue.type;
  const venueDisplay =
    venueType === "online"
      ? "Online"
      : venueType === "hybrid"
        ? "Hybrid"
        : event.venue.city || "In person";

  const isEnded = new Date(event.end_datetime).getTime() < Date.now();

  // ── Cluster / event_scope ────────────────────────────────────────────────
  // Priority: event.event_scope (direct API field) → organiser_ig cluster →
  // organiser_ig category (older fallback).
  const rawCluster =
    event.event_scope ||
    event.organizer?.ig?.cluster ||
    event.organizer?.organiser_ig?.cluster ||
    event.organizer?.ig?.category ||
    event.organizer?.organiser_ig?.category;

  const cluster = getClusterStyle(rawCluster);

  // ── Event type ────────────────────────────────────────────────────────────
  // category_name is the human-readable label (e.g. "Sprint", "Workshop").
  // event_type is the slug (e.g. "others", "hackathon").
  // resolveEventTypeValue normalises both into a canonical slug for icon lookup.
  const eventTypeSlug = resolveEventTypeValue(
    event.event_type,
    event.category_name,
  );
  const eventTypeLabel = event.category_name || event.event_type || null;
  const EventTypeIcon =
    eventTypeSlug && eventTypeSlug !== "others"
      ? (EVENT_TYPE_ICONS[eventTypeSlug] ?? Compass)
      : null;

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors focus-within:border-brand-blue hover:border-brand-blue/50">
      <div className="relative aspect-[4/5] w-full shrink-0 overflow-hidden bg-muted">
        <RemoteImage
          src={event.cover_image ?? "/images/fallback.webp"}
          alt=""
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, 50vw"
          quality={90}
          className="object-cover"
        />

        {isManageView ? (
          <EventStatusBadge
            status={event.status}
            className="absolute right-3 top-3"
          />
        ) : null}

        {event.min_karma && !isEnded ? (
          <Badge
            variant="secondary"
            className="absolute bottom-3 right-3 gap-1 text-foreground"
          >
            <Lock className="size-3" aria-hidden="true" />
            {event.min_karma.toLocaleString()} karma
          </Badge>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <h2 className="text-base font-semibold leading-snug text-foreground wrap-anywhere">
          {href ? (
            <Link
              href={href}
              className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring"
            >
              {event.title}
            </Link>
          ) : (
            event.title
          )}
        </h2>

        <div className="space-y-0.5 text-sm leading-snug text-muted-foreground">
          <div>
            <span className="font-medium text-foreground">
              {formatShortDate(event.start_datetime)}
            </span>{" "}
            · {venueDisplay}
          </div>
          <div className="wrap-anywhere">
            By {getOrganizerName(event.organizer)}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {EventTypeIcon && eventTypeLabel && (
            <Badge variant="secondary" className="gap-1">
              <EventTypeIcon className="size-3 shrink-0" aria-hidden="true" />
              {formatTypeLabel(eventTypeLabel)}
            </Badge>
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
          {isManageView && event.is_collaboration ? (
            <Badge variant="outline">Collab</Badge>
          ) : null}
        </div>

        <div className="mt-auto pt-1">
          {isManageView ? (
            <span className="text-sm text-muted-foreground">
              {event.interest_count} interested
            </span>
          ) : isEnded ? (
            <Badge variant="secondary">Event ended</Badge>
          ) : (
            <div className="relative z-10 w-fit max-w-full">
              <InterestButton
                eventId={event.id}
                eventTitle={event.title}
                status={event.viewer_interest_status}
                count={event.interest_count}
              />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
