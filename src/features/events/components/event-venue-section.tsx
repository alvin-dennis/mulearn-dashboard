import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildGoogleMapEmbedUrl } from "../hooks";
import { isHttpUrl } from "../lib/events.url";
import type { EventVenue } from "../types";
import { ExpandableMapDialog } from "./expandable-map-dialog";

/** The meeting link of an online or hybrid event. */
export function OnlineVenueCard({ venue }: { venue: EventVenue }) {
  const link = isHttpUrl(venue.online_link) ? venue.online_link : null;
  if (venue.type === "physical" || (!link && !venue.platform)) return null;

  return (
    <Card className="gap-3 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle className="text-base">
          <h2>Online Venue</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p>
          <strong>{venue.platform || "Online Meeting"}</strong> · Virtual
          session link
        </p>
        {link ? (
          <Button size="sm" asChild>
            <a href={link} target="_blank" rel="noopener noreferrer">
              Join Meeting
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </Button>
        ) : (
          <p className="text-muted-foreground">
            Link provided to registered participants
          </p>
        )}
      </CardContent>
    </Card>
  );
}

/** The map of an in-person or hybrid event. */
export function EventLocationCard({ venue }: { venue: EventVenue }) {
  const mapsUrl = isHttpUrl(venue.maps_url) ? venue.maps_url : null;
  const mapQuery = [venue.address, venue.city].filter(Boolean).join(", ");
  if (venue.type === "online" || (!mapQuery && !mapsUrl)) return null;

  return (
    <Card className="gap-3 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle className="text-base">
          <h2>Event Location</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-hidden rounded-xl border border-border">
          {mapQuery && (
            <iframe
              className="h-56 w-full"
              src={buildGoogleMapEmbedUrl(mapQuery)}
              title="Event location map"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0 text-sm wrap-anywhere">
              {venue.address && (
                <p className="font-semibold text-foreground">{venue.address}</p>
              )}
              {venue.city && (
                <p className="text-muted-foreground">{venue.city}</p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {mapsUrl && (
                <Button variant="outline" size="sm" asChild>
                  <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
                    Open in Maps
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                </Button>
              )}
              {mapQuery && (
                <ExpandableMapDialog
                  mapQuery={mapQuery}
                  mapsUrl={mapsUrl}
                  venueName={venue.address ?? venue.city}
                />
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
