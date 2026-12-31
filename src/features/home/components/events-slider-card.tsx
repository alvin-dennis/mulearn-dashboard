"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { RemoteImage } from "@/components/ui/remote-image";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import {
  formatEventDateTime,
  useFeaturedEvents,
} from "@/features/events/hooks";
import { cn } from "@/lib/utils";

const FALLBACK_COVER = "/images/fallback.webp";
const CARD_CLASS = "h-full rounded-2xl border border-border bg-card";

/** Featured events, one at a time, with the next two as small previews. */
export function EventsSliderCard() {
  const { data, isLoading, error, refetch } = useFeaturedEvents({
    pageIndex: 1,
    perPage: 10,
  });
  const events = data?.data ?? [];

  const total = events.length;
  const canSlide = total > 1;
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [direction, setDirection] = useState<"forward" | "backward">("forward");
  const currentEvent = events[index];

  useEffect(() => {
    if (!canSlide || isPaused) {
      return;
    }
    const id = setInterval(() => {
      setIndex((prev) => {
        if (direction === "forward") {
          if (prev >= total - 1) {
            setDirection("backward");
            return total - 2;
          }
          return prev + 1;
        }
        if (prev <= 0) {
          setDirection("forward");
          return 1;
        }
        return prev - 1;
      });
    }, 4000);
    return () => clearInterval(id);
  }, [canSlide, total, isPaused, direction]);

  if (isLoading) {
    return <Skeleton className="h-full min-h-88 rounded-2xl" />;
  }

  if (!currentEvent) {
    return (
      <section
        aria-label="Featured events"
        className={cn(CARD_CLASS, "flex items-center justify-center p-5")}
      >
        {error ? (
          <QueryErrorState
            title="Couldn't load events"
            error={error}
            onRetry={() => refetch()}
          />
        ) : (
          <StateDisplay
            variant="no-events"
            size="sm"
            className="py-4"
            title="No featured events right now"
            description="See everything that's coming up on the events page."
            action={
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/events">Browse events</Link>
              </Button>
            }
          />
        )}
      </section>
    );
  }

  const goTo = (target: number) => setIndex((target + total) % total);
  const upNext = [1, 2]
    .filter((offset) => offset < total)
    .map((offset) => (index + offset) % total);
  const venue = currentEvent.venue?.type;

  return (
    <section
      aria-label="Featured events"
      className={cn(
        CARD_CLASS,
        "grid gap-4 p-3 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-5 xl:grid-cols-[16rem_minmax(0,1fr)]",
      )}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className="relative h-56 overflow-hidden rounded-xl bg-muted sm:h-full sm:min-h-80">
        <RemoteImage
          key={currentEvent.id}
          src={currentEvent.cover_image ?? FALLBACK_COVER}
          alt=""
          fill
          sizes="(min-width: 640px) 256px, 100vw"
          className="object-cover"
        />
      </div>

      <div className="flex min-w-0 flex-col items-start gap-3 p-1 sm:py-2 sm:pr-2">
        <Badge variant="secondary" className="bg-brand-blue/10 text-brand-blue">
          Happening Now
        </Badge>
        {/* Two lines are always reserved, so the card doesn't jump. */}
        <h2 className="line-clamp-2 min-h-[2lh] text-2xl leading-tight font-bold text-foreground wrap-anywhere">
          {currentEvent.title}
        </h2>
        <p className="text-sm text-muted-foreground">
          {formatEventDateTime(currentEvent.start_datetime)}
          {venue && (
            <>
              {" · "}
              <span className="capitalize">{venue}</span>
            </>
          )}
        </p>
        <Button asChild>
          <Link href={`/dashboard/events/${currentEvent.id}`}>
            Explore Event
          </Link>
        </Button>

        {canSlide && (
          <div className="mt-auto w-full space-y-3 pt-2">
            <ul className="grid grid-cols-2 gap-2">
              {upNext.map((eventIndex) => {
                const event = events[eventIndex];
                return (
                  <li key={event.id}>
                    <button
                      type="button"
                      onClick={() => goTo(eventIndex)}
                      className="flex size-full cursor-pointer items-center gap-2.5 rounded-xl bg-muted p-2 text-left outline-none transition-colors hover:bg-brand-blue/10 focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="relative h-10 w-9 shrink-0 overflow-hidden rounded-lg bg-card">
                        <RemoteImage
                          src={event.cover_image ?? FALLBACK_COVER}
                          alt=""
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      </span>
                      <span className="line-clamp-2 min-w-0 text-xs font-semibold text-foreground wrap-anywhere">
                        {event.title}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Previous event"
                onClick={() => goTo(index - 1)}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <div className="flex gap-1.5">
                {events.map((event, dotIndex) => (
                  <button
                    key={event.id}
                    type="button"
                    aria-label={`Go to event ${dotIndex + 1}`}
                    aria-current={dotIndex === index}
                    onClick={() => goTo(dotIndex)}
                    className={cn(
                      "relative h-2 cursor-pointer rounded-full outline-none transition-all after:absolute after:-inset-x-0.5 after:-inset-y-2 focus-visible:ring-2 focus-visible:ring-ring",
                      dotIndex === index
                        ? "w-6 bg-brand-blue"
                        : "w-2 bg-muted-foreground/40 hover:bg-muted-foreground",
                    )}
                  />
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Next event"
                onClick={() => goTo(index + 1)}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
