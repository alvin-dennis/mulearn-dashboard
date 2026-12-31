import { ChevronLeft, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { RemoteImage } from "@/components/ui/remote-image";
import type { EventDetail } from "../types";

interface EventHeroBannerProps {
  event: EventDetail;
  organizerName: string;
  organizerLogo: string | null;
}

export function EventHeroBanner({
  event,
  // organizerName,
  // organizerLogo,
}: EventHeroBannerProps) {
  const router = useRouter();
  const now = Date.now();
  const startTs = new Date(event.start_datetime).getTime();
  const endTs = new Date(event.end_datetime).getTime();

  const isUpcoming = startTs > now;
  const isEnded = endTs < now;
  const isLive = !isUpcoming && !isEnded;

  return (
    // Grows with a long title; the top padding below keeps it off the buttons.
    <div className="relative flex min-h-52 w-full flex-col justify-end overflow-hidden rounded-2xl bg-overlay md:min-h-72">
      <RemoteImage
        src={event.banner_image || event.cover_image}
        alt={event.title}
        fill
        sizes="(min-width: 1280px) 1200px, 100vw"
        quality={90}
        priority
        className="object-cover"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-overlay/75 via-overlay/30 to-transparent" />

      {/* Top Row Controls */}
      <Button
        variant="default"
        size="icon"
        onClick={() => router.back()}
        className="absolute left-4 top-4 z-30"
        aria-label="Go back"
      >
        <ChevronLeft className="size-4" />
      </Button>

      {/* Top Right: Status Pill */}
      <div className="absolute right-4 top-4 z-20">
        {isUpcoming && (
          <span className="rounded-full bg-brand-blue px-3 py-1 text-xs font-bold text-on-overlay">
            Upcoming
          </span>
        )}
        {isLive && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success px-3 py-1 text-xs font-bold text-overlay">
            <span className="size-1.5 animate-pulse rounded-full bg-overlay" />
            Live Now
          </span>
        )}
        {isEnded && (
          <span className="rounded-full bg-overlay/60 px-3 py-1 text-xs font-semibold text-on-overlay backdrop-blur-sm">
            Ended
          </span>
        )}
      </div>

      {/* Bottom Content */}
      <div className="relative z-20 p-5 pt-16">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {event.is_featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-warning px-3 py-1 text-xs font-bold text-overlay">
                <Star className="size-3" /> Featured
              </span>
            )}
            {Array.isArray(event.tags) &&
              event.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag as string}
                  className="rounded-full border border-on-overlay/20 bg-on-overlay/15 px-3 py-1 text-xs text-on-overlay backdrop-blur-sm"
                >
                  {tag as string}
                </span>
              ))}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-on-overlay wrap-anywhere sm:text-4xl">
            {event.title}
          </h1>
        </div>
      </div>
    </div>
  );
}
