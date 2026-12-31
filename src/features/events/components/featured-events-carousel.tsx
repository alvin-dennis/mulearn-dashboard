"use client";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Globe,
  MapPin,
  Radio,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { RemoteImage } from "@/components/ui/remote-image";
import { Skeleton } from "@/components/ui/skeleton";
import { FEATURED_SLIDE_INTERVAL } from "../constants";
import { formatEventDate, useFeaturedEvents } from "../hooks";
import { InterestButton } from "./interest-button";

function VenueIcon({
  venueType,
  className,
}: {
  venueType?: string;
  className?: string;
}) {
  if (venueType === "online") return <Globe className={className} />;
  if (venueType === "hybrid") return <Radio className={className} />;
  return <MapPin className={className} />;
}

export function FeaturedEventsCarousel() {
  const { data, isLoading } = useFeaturedEvents({ pageIndex: 1, perPage: 10 });
  const featuredEvents = data?.data ?? [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const goTo = useCallback(
    (index: number) => {
      setActiveIndex(
        ((index % featuredEvents.length) + featuredEvents.length) %
          featuredEvents.length,
      );
    },
    [featuredEvents.length],
  );

  const goNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const goPrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    if (paused || featuredEvents.length <= 1) return;
    timerRef.current = setTimeout(goNext, FEATURED_SLIDE_INTERVAL);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [paused, featuredEvents.length, goNext]);

  if (isLoading) {
    return <Skeleton className="h-48 w-full rounded-2xl md:h-56" />;
  }

  if (featuredEvents.length === 0) return null;

  const event = featuredEvents[activeIndex];
  const venueType = event.venue.type;
  const venueDisplay =
    venueType === "online"
      ? "Online Event"
      : venueType === "hybrid"
        ? "Hybrid Event"
        : "Physical Event";
  return (
    <section
      aria-label="Featured events carousel"
      className="group relative min-h-72 w-full overflow-hidden rounded-2xl md:min-h-96 lc-slide-up"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Slides */}
      {featuredEvents.map((ev, i) => (
        <div
          key={ev.id}
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            opacity: i === activeIndex ? 1 : 0,
            zIndex: i === activeIndex ? 1 : 0,
          }}
          aria-hidden={i !== activeIndex}
        >
          <RemoteImage
            src={ev.cover_image ?? "/images/fallback.webp"}
            alt={ev.title}
            fill
            sizes="(min-width: 1024px) 1200px, 100vw"
            quality={90}
            className="object-cover"
            priority={i === 0}
          />
        </div>
      ))}

      {/* Gradient overlay */}
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-overlay/90 via-overlay/50 to-transparent" />

      {/* Content overlay: fills the slide so the title link covers all of it */}
      <div className="absolute inset-0 z-20 flex flex-col justify-end p-6 text-on-overlay sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 space-y-3">
            {/* Title */}
            <h2 className="text-xl font-bold tracking-tight text-on-overlay sm:text-2xl lg:text-3xl">
              <Link
                href={`/dashboard/events/${event.id}`}
                className="underline-offset-2 outline-none after:absolute after:inset-0 after:rounded-2xl hover:underline focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-on-overlay"
              >
                {event.title}
              </Link>
            </h2>

            {/* Frosted glass info pill */}
            <div className="inline-flex items-center gap-2 rounded-full bg-on-overlay/15 backdrop-blur-sm border border-on-overlay/20 px-4 py-2 text-sm text-on-overlay/90">
              <CalendarDays className="h-4 w-4" />
              <span>{formatEventDate(event.start_datetime)}</span>
              <span>|</span>
              <VenueIcon venueType={venueType} className="h-4 w-4" />
              <span>{venueDisplay}</span>
            </div>
          </div>

          <div className="relative z-20 shrink-0">
            <InterestButton
              eventId={event.id}
              eventTitle={event.title}
              status={event.viewer_interest_status}
              count={event.interest_count}
              onPhoto
            />
          </div>
        </div>

        {/* Dots */}
        {featuredEvents.length > 1 ? (
          <div className="relative z-20 mt-6 flex w-fit items-center gap-2">
            {featuredEvents.map((ev, i) => (
              <button
                key={ev.id}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => goTo(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === activeIndex
                    ? "w-8 bg-on-overlay"
                    : "w-2 bg-on-overlay/40 hover:bg-on-overlay/60"
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>

      {/* Prev / Next arrows */}
      {featuredEvents.length > 1 ? (
        <>
          <Button
            type="button"
            variant={"default"}
            aria-label="Previous slide"
            onClick={goPrev}
            className="absolute left-3 top-1/2 z-20 -translate-y-1/2 hidden md:flex rounded-full backdrop-blur-sm p-2"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button
            type="button"
            variant={"default"}
            aria-label="Next slide"
            onClick={goNext}
            className="absolute right-3 top-1/2 z-20 -translate-y-1/2 hidden md:flex rounded-full backdrop-blur-sm p-2"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </>
      ) : null}
    </section>
  );
}
