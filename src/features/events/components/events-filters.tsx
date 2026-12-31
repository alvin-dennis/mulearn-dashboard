"use client";

import { SearchBar } from "@/components/dashboard/table/SearchBar";
import { FilterSelect } from "@/components/ui/filter-select";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  EVENT_SORT_DEFAULT,
  EVENT_SORT_OPTIONS,
} from "../constants/events.constants";

interface FilterOption {
  label: string;
  value: string;
}

// Two per row on phones, a fixed width above that.
const FILTER_CLASS =
  "w-auto min-w-0 rounded-full max-sm:flex-1 max-sm:basis-2/5 data-[size=default]:h-10 sm:w-40";

interface EventsFiltersProps {
  search: string;
  onSearch: (query: string) => void;
  /** "all" means no filter, here and for the event type. */
  selectedCluster: string;
  onClusterChange: (cluster: string) => void;
  selectedEventType: string;
  onEventTypeChange: (eventType: string) => void;
  clusters: FilterOption[];
  eventTypes: FilterOption[];
  isLoadingOptions?: boolean;
  sortBy?: string;
  onSortChange: (value: string) => void;
}

export function EventsFilters({
  search,
  onSearch,
  selectedCluster,
  onClusterChange,
  selectedEventType,
  onEventTypeChange,
  clusters,
  eventTypes,
  isLoadingOptions = false,
  sortBy = EVENT_SORT_DEFAULT,
  onSortChange,
}: EventsFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchBar
        onSearch={onSearch}
        value={search}
        placeholder="Search events"
        size="md"
        showButton={false}
        className="w-full sm:max-w-sm"
      />

      {isLoadingOptions ? (
        <>
          <Skeleton className="h-10 rounded-full max-sm:flex-1 max-sm:basis-2/5 sm:w-40" />
          <Skeleton className="h-10 rounded-full max-sm:flex-1 max-sm:basis-2/5 sm:w-40" />
        </>
      ) : (
        <>
          <FilterSelect
            label="Cluster"
            allLabel="Cluster: All"
            value={selectedCluster === "all" ? "" : selectedCluster}
            onChange={(value) => onClusterChange(value || "all")}
            options={clusters}
            className={FILTER_CLASS}
          />
          <FilterSelect
            label="Event type"
            allLabel="Type: All"
            value={selectedEventType === "all" ? "" : selectedEventType}
            onChange={(value) => onEventTypeChange(value || "all")}
            options={eventTypes}
            className={FILTER_CLASS}
          />
        </>
      )}

      <Select value={sortBy} onValueChange={onSortChange}>
        <SelectTrigger className={FILTER_CLASS} aria-label="Sort events">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {EVENT_SORT_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
