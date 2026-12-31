import { Button } from "@/components/ui/button";
import { formatShortDate } from "@/lib/datetime";
import type { EventDetail } from "../types";
import { canRegister } from "./event-registration-card";

/** Phones only: keeps Register in reach. Hidden when there's nothing to open. */
export function EventMobileBar({ event }: { event: EventDetail }) {
  if (!canRegister(event) || !event.registration_url) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background px-4 py-3 md:hidden">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">
            {event.title}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatShortDate(event.start_datetime)}
          </p>
        </div>
        <Button asChild>
          <a
            href={event.registration_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Register Now
          </a>
        </Button>
      </div>
    </div>
  );
}
