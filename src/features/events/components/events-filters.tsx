"use client";

import { Check, ChevronDown, Loader2 } from "lucide-react";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getClusterStyle } from "@/features/interest-groups/lib/cluster";
import { cn } from "@/lib/utils";
import {
  EVENT_SORT_DEFAULT,
  EVENT_SORT_OPTIONS,
} from "../constants/events.constants";

interface ClusterOption {
  label: string;
  value: string;
}

interface EventTypeOption {
  label: string;
  value: string;
}

function getClusterDotStyle(value: string): string {
  return getClusterStyle(value)?.dotClass ?? "bg-muted-foreground";
}

// Two per row on phones, a fixed width above that.
const FILTER_CLASS =
  "min-w-0 rounded-full max-sm:flex-1 max-sm:basis-2/5 data-[size=default]:h-10 sm:w-40";

interface EventsFiltersProps {
  onSearch: (query: string) => void;
  selectedCluster: string;
  onClusterChange?: (cluster: string) => void;
  selectedEventType?: string;
  onEventTypeChange?: (eventType: string) => void;
  clusters: ClusterOption[];
  isLoadingClusters?: boolean;
  eventTypes?: EventTypeOption[];
  isLoadingEventTypes?: boolean;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  onCategoryChange?: (category: string) => void;
  selectedCategory?: string;
  /** Current `sortBy` value. Omit `onSortChange` to hide the sort control. */
  sortBy?: string;
  onSortChange?: (value: string) => void;
}

export function EventsFilters({
  onSearch,
  selectedCluster,
  onClusterChange,
  selectedEventType = "all",
  onEventTypeChange,
  clusters,
  isLoadingClusters = false,
  eventTypes = [],
  isLoadingEventTypes = false,
  sortBy = EVENT_SORT_DEFAULT,
  onSortChange,
}: EventsFiltersProps) {
  const selectedClusterOption =
    clusters.find((c) => c.value === selectedCluster) ?? clusters[0];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchBar
        onSearch={onSearch}
        placeholder="Search events"
        size="md"
        showButton={false}
        className="w-full sm:max-w-sm"
      />

      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
        {/* Cluster DropdownMenu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="plain"
              id="cluster-filter-trigger"
              className={cn(
                FILTER_CLASS,
                "h-10 justify-between border border-input font-normal text-foreground",
              )}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="sr-only">Cluster:</span>
                {isLoadingClusters ? (
                  <Loader2 className="h-3 w-3 animate-spin shrink-0" />
                ) : (
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full shrink-0",
                      getClusterDotStyle(selectedCluster),
                    )}
                  />
                )}
                <span className="truncate">
                  {selectedCluster === "all"
                    ? "All clusters"
                    : (selectedClusterOption?.label ?? "All clusters")}
                </span>
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 opacity-60" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="start"
            className="w-48 p-1"
            id="cluster-filter-menu"
          >
            {isLoadingClusters ? (
              <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading clusters…
              </div>
            ) : (
              clusters.map((cluster) => {
                const isSelected = selectedCluster === cluster.value;
                return (
                  <DropdownMenuItem
                    key={cluster.value}
                    id={`cluster-option-${cluster.value}`}
                    className={cn(
                      "flex items-center gap-2 rounded-md px-3 py-2 cursor-pointer transition-colors",
                      isSelected && "font-semibold",
                    )}
                    onSelect={() => onClusterChange?.(cluster.value)}
                  >
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full shrink-0",
                        getClusterDotStyle(cluster.value),
                      )}
                    />
                    <span className="flex-1">{cluster.label}</span>
                    {isSelected && (
                      <Check className="h-4 w-4 shrink-0 text-primary" />
                    )}
                  </DropdownMenuItem>
                );
              })
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Event type dropdown */}
        <Select value={selectedEventType} onValueChange={onEventTypeChange}>
          <SelectTrigger
            className={FILTER_CLASS}
            id="event-type-filter"
            aria-label="Event type"
          >
            <SelectValue
              placeholder={
                isLoadingEventTypes ? "Loading..." : "Select event type"
              }
            />
          </SelectTrigger>
          <SelectContent>
            {isLoadingEventTypes ? (
              <div className="flex items-center justify-center p-4 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Loading types...
              </div>
            ) : (
              eventTypes.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>

        {/* Sort dropdown */}
        {onSortChange && (
          <Select value={sortBy} onValueChange={onSortChange}>
            <SelectTrigger
              className={FILTER_CLASS}
              id="event-sort-filter"
              aria-label="Sort events"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EVENT_SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  );
}
