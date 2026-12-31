"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { RemoteImage } from "@/components/ui/remote-image";
import { Skeleton } from "@/components/ui/skeleton";
import { getClusterStyle } from "@/features/interest-groups/lib/cluster";
import { cn } from "@/lib/utils";
import { FEATURED_SLIDE_INTERVAL } from "../constants";
import { formatEventDateRange, useFeaturedEvents } from "../hooks";
import {
  formatTypeLabel,
  getEventCluster,
  getOrganizerName,
} from "../lib/event-display";
import { InterestButton } from "./interest-button";

const VENUE_LABELS: Record<string, string> = {
  online: "Online Event",
  hybrid: "Hybrid Event",
};

const ARROW_CLASS =
  "bg-on-brand/20 text-on-brand hover:bg-on-brand/30 hover:text-on-brand";

/**
 * Every poster stays on the page and only its position changes, so the browser
 * can slide it: the current one in front, its neighbours on each side, and the
 * rest waiting out of sight.
 */
function getPosterClass(index: number, activeIndex: number, total: number) {
  const offset = (index - activeIndex + total) % total;
  if (offset === 0) return "z-20 -translate-x-1/2 shadow-2xl";
  if (offset === 1) return "z-10 translate-x-[6%] scale-75 opacity-60";
  if (offset === total - 1) {
    return "z-10 -translate-x-[106%] scale-75 opacity-60";
  }
  return offset <= total / 2
    ? "translate-x-[60%] scale-50 opacity-0"
    : "-translate-x-[160%] scale-50 opacity-0";
}

export function FeaturedEventsCarousel() {
  const { data, isLoading } = useFeaturedEvents({ pageIndex: 1, perPage: 10 });
  const featuredEvents = data?.data ?? [];
  const total = featuredEvents.length;

  const [slide, setSlide] = useState(0);
  const [isGoingBack, setIsGoingBack] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  // A refetch can return fewer events than the slide we're on.
  const activeIndex = slide < total ? slide : 0;

  const goTo = useCallback(
    (index: number) => {
      setIsGoingBack(index < activeIndex);
      setSlide((index + total) % total);
    },
    [total, activeIndex],
  );

  useEffect(() => {
    if (isPaused || total <= 1) return;
    const timer = setTimeout(
      () => goTo(activeIndex + 1),
      FEATURED_SLIDE_INTERVAL,
    );
    return () => clearTimeout(timer);
  }, [isPaused, total, activeIndex, goTo]);

  if (isLoading) {
    return <Skeleton className="h-144 w-full rounded-3xl md:h-80" />;
  }

  if (total === 0) return null;

  const event = featuredEvents[activeIndex];
  const typeLabel = event.category_name || event.event_type;
  const cluster = getClusterStyle(getEventCluster(event));
  const chips = [
    typeLabel && formatTypeLabel(typeLabel),
    cluster?.label,
    event.min_karma > 0 && `${event.min_karma.toLocaleString()} karma to join`,
  ].filter(Boolean);

  return (
    <section
      aria-label="Featured events carousel"
      className="grid items-center gap-6 overflow-hidden rounded-3xl bg-brand-blue p-5 text-on-brand sm:p-8 md:grid-cols-2"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className="relative mx-auto aspect-3/2 w-full max-w-md md:order-last">
        {featuredEvents.map((item, index) => (
          <div
            key={item.id}
            className={cn(
              "absolute left-1/2 top-0 aspect-4/5 h-full overflow-hidden rounded-2xl bg-muted transition-all duration-700 ease-in-out",
              getPosterClass(index, activeIndex, total),
            )}
          >
            <RemoteImage
              src={item.cover_image ?? "/images/fallback.webp"}
              alt=""
              fill
              sizes="260px"
              quality={90}
              className="object-cover"
              priority={index === 0}
            />
          </div>
        ))}
      </div>

      <div className="flex min-w-0 flex-col items-start gap-3">
        <span className="rounded-full bg-on-brand/20 px-3 py-1 text-xs font-semibold">
          Featured events
        </span>
        {/* A new key per event, so its text slides in with its poster. */}
        <div
          key={event.id}
          className={cn(
            "flex w-full min-w-0 flex-col items-start gap-3 animate-in fade-in duration-700 ease-in-out",
            isGoingBack ? "slide-in-from-left-12" : "slide-in-from-right-12",
          )}
        >
          <h2 className="line-clamp-3 font-display text-2xl font-bold leading-tight wrap-anywhere sm:text-3xl">
            {event.title}
          </h2>
          <p className="text-sm wrap-anywhere">
            {formatEventDateRange(event.start_datetime, event.end_datetime)} ·{" "}
            {VENUE_LABELS[event.venue.type] ?? "Physical Event"} · By{" "}
            {getOrganizerName(event.organizer)}
          </p>

          {chips.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {chips.map((chip) => (
                <li
                  key={String(chip)}
                  className="rounded-full bg-on-brand px-2.5 py-0.5 text-xs font-medium text-ring"
                >
                  {chip}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-1 flex flex-wrap gap-2">
            <Button variant="inverted" asChild>
              <Link href={`/dashboard/events/${event.id}`}>
                Explore Event<span className="sr-only">: {event.title}</span>
              </Link>
            </Button>
            <InterestButton
              eventId={event.id}
              eventTitle={event.title}
              status={event.viewer_interest_status}
              count={event.interest_count}
              onBrand
            />
          </div>
        </div>

        {total > 1 && (
          <div className="mt-1 flex items-center gap-2">
            <Button
              variant="plain"
              size="icon-sm"
              aria-label="Previous slide"
              onClick={() => goTo(activeIndex - 1)}
              className={ARROW_CLASS}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <div className="flex items-center">
              {featuredEvents.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={index === activeIndex ? "true" : undefined}
                  onClick={() => goTo(index)}
                  className="flex h-6 cursor-pointer items-center rounded-full px-1 outline-none focus-visible:ring-2 focus-visible:ring-on-brand"
                >
                  <span
                    className={cn(
                      "h-2 rounded-full transition-all",
                      index === activeIndex
                        ? "w-6 bg-on-brand"
                        : "w-2 bg-on-brand/40",
                    )}
                  />
                </button>
              ))}
            </div>
            <Button
              variant="plain"
              size="icon-sm"
              aria-label="Next slide"
              onClick={() => goTo(activeIndex + 1)}
              className={ARROW_CLASS}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
