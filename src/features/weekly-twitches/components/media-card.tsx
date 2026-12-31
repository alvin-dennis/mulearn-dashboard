"use client";

import { Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RemoteImage } from "@/components/ui/remote-image";
import { Skeleton } from "@/components/ui/skeleton";
import { chipColor } from "@/lib/chip-colors";
import { cn } from "@/lib/utils";
import { formatContentDate } from "../lib/format-date";
import { formatTime } from "../lib/format-time";
import type { ContentStatus } from "../schemas";
import { ContentStatusBadge } from "./content-status-badge";

export interface MediaCardProps {
  id: string;
  title: string;
  subtitle?: string;
  date: string;
  time?: string | null;
  status: ContentStatus;
  imageSrc?: string | null;
  tags?: string[];
  onClick: () => void;
}

export function MediaCard({
  id,
  title,
  subtitle,
  date,
  time,
  status,
  imageSrc,
  tags = [],
  onClick,
}: MediaCardProps) {
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors focus-within:border-brand-blue hover:border-brand-blue/50">
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <RemoteImage
          src={imageSrc}
          alt=""
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, 50vw"
          className="object-cover"
          fallback={
            <div
              className={cn(
                "absolute inset-0 flex items-center justify-center",
                chipColor(id),
              )}
            >
              <Mic className="size-10" aria-hidden="true" />
            </div>
          }
        />
        <ContentStatusBadge
          status={status}
          className="absolute right-3 bottom-3"
        />
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
        <h2 className="line-clamp-2 text-base leading-snug font-semibold text-foreground wrap-anywhere">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">
          {[formatContentDate(date), formatTime(time)]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {subtitle && (
          <p className="text-sm text-muted-foreground wrap-anywhere">
            {subtitle}
          </p>
        )}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tags.map((tag) => (
              <span
                key={tag}
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                  chipColor(tag),
                )}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
        {/* The button covers the card, so a click anywhere opens it. */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={`View details: ${title}`}
          onClick={onClick}
          className="static mt-auto w-fit after:absolute after:inset-0 after:rounded-2xl"
        >
          View details
        </Button>
      </div>
    </article>
  );
}

export function MediaCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-2 p-4">
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-8 w-24 rounded-full" />
      </div>
    </div>
  );
}
