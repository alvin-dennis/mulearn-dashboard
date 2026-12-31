"use client";

import { ExternalLink, MapPin, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { buildGoogleMapEmbedUrl } from "../hooks";

interface ExpandableMapDialogProps {
  mapQuery: string;
  mapsUrl: string | null;
  venueName: string | null;
}

export function ExpandableMapDialog({
  mapQuery,
  mapsUrl,
  venueName,
}: ExpandableMapDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" size="sm">
          <Maximize2 className="size-3.5" aria-hidden="true" />
          Open large map
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle>Event Location</DialogTitle>
        </DialogHeader>
        <iframe
          title="Expanded event location map"
          src={buildGoogleMapEmbedUrl(mapQuery)}
          className="h-[60vh] w-full rounded-xl border border-border"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="inline-flex min-w-0 items-center gap-2 text-muted-foreground">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            {venueName ?? "Venue not set"}
          </p>
          {mapsUrl && (
            <Button variant="outline" size="sm" asChild>
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
                Open in Maps
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
