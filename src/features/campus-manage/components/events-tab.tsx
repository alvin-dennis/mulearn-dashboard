"use client";

import { isSameDay } from "date-fns";
import { CalendarDays, Heart, MapPin, Plus } from "lucide-react";
import Link from "next/link";
import Pagination from "@/components/dashboard/table/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CustomDateTimePicker } from "@/components/ui/custom-datetime-picker";
import { FilterSelect } from "@/components/ui/filter-select";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { RemoteImage } from "@/components/ui/remote-image";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { useEventTypeScope } from "@/features/events";
import { chipColor } from "@/lib/chip-colors";
import { formatShortDate } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import { useCampusEvents } from "../hooks";
import { PAGE_SIZE } from "../lib/labels";
import type { CampusEvent, CampusEventFilters } from "../types";

const STATUS_OPTIONS = [
  { label: "Draft", value: "draft" },
  { label: "Published", value: "published" },
  { label: "Ongoing", value: "ongoing" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

export const NO_EVENT_FILTERS: CampusEventFilters = {
  page: 1,
  status: "",
  type: "",
  date: "",
};

const GRID = "grid gap-4 sm:grid-cols-2 xl:grid-cols-4";

const formatDateRange = (start: string, end: string) => {
  if (!start) return "Date TBD";
  if (!end || isSameDay(new Date(start), new Date(end))) {
    return formatShortDate(start);
  }
  return `${formatShortDate(start)} – ${formatShortDate(end)}`;
};

function EventCard({ event }: { event: CampusEvent }) {
  return (
    <Card className="gap-0 overflow-hidden rounded-2xl py-0 shadow-none">
      <div className="relative aspect-video w-full shrink-0 bg-muted">
        <RemoteImage
          src={event.coverImage}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
          className="object-cover"
          fallback={
            <div className="flex size-full items-center justify-center bg-brand-blue/10 text-brand-blue">
              <CalendarDays className="size-10" aria-hidden="true" />
            </div>
          }
        />
        <Badge
          variant="secondary"
          className="absolute right-3 bottom-3 bg-card text-foreground capitalize"
        >
          {event.status}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="font-semibold text-foreground wrap-anywhere">
            {event.title}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-brand-blue">
            <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
            {formatDateRange(event.date, event.endDate)}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground capitalize">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            <span className="wrap-anywhere">
              {event.venueCity} · {event.venueType}
            </span>
          </p>
        </div>

        {event.tags.length > 0 && (
          <ul aria-label="Tags" className="flex flex-wrap gap-1.5">
            {event.tags.map((tag) => (
              <li key={tag}>
                <Badge variant="secondary" className={chipColor(tag)}>
                  {tag}
                </Badge>
              </li>
            ))}
          </ul>
        )}

        <dl className="grid grid-cols-3 gap-2 text-xs">
          {[
            { label: "Category", value: event.type },
            { label: "Scope", value: event.scope },
            { label: "Organiser", value: event.organiserType },
          ].map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-semibold text-foreground capitalize wrap-anywhere">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground tabular-nums">
            <Heart
              aria-hidden="true"
              className={cn(
                "size-4",
                event.interestCount > 0 && "fill-destructive text-destructive",
              )}
            />
            {event.interestCount.toLocaleString()} interested
          </span>
          <Button asChild variant="outline" size="sm">
            <Link
              href={`/dashboard/events/${event.id}`}
              aria-label={`Open ${event.title}`}
            >
              Open
            </Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}

interface EventsTabProps {
  filters: CampusEventFilters;
  onFiltersChange: (filters: CampusEventFilters) => void;
}

export function EventsTab({ filters, onFiltersChange }: EventsTabProps) {
  const { data, error, refetch } = useCampusEvents(filters);
  // The backend's own event types, so the filter sends values it can match
  // ("others", not "other").
  const { data: eventTypeScope } = useEventTypeScope();

  const total = data?.pagination.count || (data?.items.length ?? 0);
  const isFiltered = Boolean(filters.status || filters.type || filters.date);

  const changeFilter = (change: Partial<CampusEventFilters>) =>
    onFiltersChange({ ...filters, page: 1, ...change });

  const clearButton = (
    <Button variant="outline" onClick={() => onFiltersChange(NO_EVENT_FILTERS)}>
      View all events
    </Button>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <FilterSelect
            label="Event status"
            value={filters.status}
            onChange={(status) => changeFilter({ status })}
            options={STATUS_OPTIONS}
            allLabel="All statuses"
          />
          <FilterSelect
            label="Event type"
            value={filters.type}
            onChange={(type) => changeFilter({ type })}
            options={eventTypeScope?.event_type ?? []}
            allLabel="All types"
          />
          <CustomDateTimePicker
            hideTime
            clearable
            value={filters.date && `${filters.date}T00:00`}
            onChange={(picked) => changeFilter({ date: picked.slice(0, 10) })}
            placeholder="Any date"
            aria-label={`Event date: ${filters.date ? formatShortDate(filters.date) : "any"}`}
            className="w-full sm:w-48"
          />
          {isFiltered && clearButton}
        </div>
        <Button asChild>
          <Link href="/dashboard/manage-events">
            <Plus /> Create Event
          </Link>
        </Button>
      </div>

      {data ? (
        data.items.length > 0 ? (
          <div className={GRID}>
            {data.items.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <StateDisplay
            variant="no-events"
            title={isFiltered ? "No events match" : undefined}
            description={
              isFiltered
                ? "Try a different status, type or date."
                : "Events your campus runs will appear here."
            }
            action={isFiltered && clearButton}
          />
        )
      ) : error ? (
        <QueryErrorState
          title="Couldn't load your events"
          error={error}
          onRetry={() => refetch()}
        />
      ) : (
        <div className={GRID} aria-busy="true">
          {["a", "b", "c", "d"].map((key) => (
            <Skeleton key={key} className="h-96 w-full rounded-2xl" />
          ))}
        </div>
      )}

      {total > PAGE_SIZE && (
        <Pagination
          currentPage={filters.page}
          totalPages={Math.ceil(total / PAGE_SIZE)}
          onPageChange={(page) => onFiltersChange({ ...filters, page })}
          perPage={PAGE_SIZE}
          totalCount={total}
        />
      )}
    </div>
  );
}
