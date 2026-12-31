import { Building2 } from "lucide-react";
import { RemoteImage } from "@/components/ui/remote-image";
import { organizerTypeLabel } from "../hooks";
import type { EventDetail } from "../types";

interface EventOrganizerCardProps {
  event: EventDetail;
  organizerName: string;
  organizerLogo: string | null;
}

export function EventOrganizerCard({
  event,
  organizerName,
  organizerLogo,
}: EventOrganizerCardProps) {
  const initials = organizerName.slice(0, 2).toUpperCase();

  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex items-center gap-2.5 px-5 py-4">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10">
          <Building2 className="size-4 text-primary" />
        </div>
        <h2 className="text-base font-bold text-foreground">Organizer</h2>
      </div>
      <div className="flex items-center gap-3 px-5 pb-5">
        <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-background">
          <RemoteImage
            src={organizerLogo}
            alt={organizerName}
            fill
            sizes="48px"
            className="object-cover"
            fallback={
              <div className="flex size-full items-center justify-center bg-primary">
                <span className="text-sm font-black text-primary-foreground">
                  {initials}
                </span>
              </div>
            }
          />
        </div>
        <div className="min-w-0">
          <p
            title={organizerName}
            className="text-sm font-bold text-foreground wrap-break-word line-clamp-2"
          >
            {organizerName}
          </p>
          {event.organizer.type !== "admin" && (
            <p className="text-xs capitalize text-muted-foreground">
              {organizerTypeLabel(event.organizer.type)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
