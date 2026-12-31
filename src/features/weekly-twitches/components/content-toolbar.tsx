"use client";

import { SearchBar } from "@/components/dashboard/table/SearchBar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ZONE_OPTIONS } from "../lib/zones";

interface FilterSelectProps {
  label: string;
  /** Empty when nothing is picked. */
  value: string;
  /** What the empty value reads as, e.g. "All". */
  emptyLabel: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}

// Radix doesn't allow an item with an empty value.
const EMPTY = "__empty__";

function FilterSelect({
  label,
  value,
  emptyLabel,
  options,
  onChange,
}: FilterSelectProps) {
  return (
    <Select
      value={value || EMPTY}
      onValueChange={(next) => onChange(next === EMPTY ? "" : next)}
    >
      <SelectTrigger
        aria-label={label}
        className="shrink-0 rounded-full px-4 data-[size=default]:h-10"
      >
        <span>
          {label}: <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={EMPTY}>{emptyLabel}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const STATUS_OPTIONS = [
  { value: "upcoming", label: "Upcoming" },
  { value: "ongoing", label: "Ongoing" },
];

const SORT_OPTIONS = [
  { value: "date", label: "Date (Soonest first)" },
  { value: "-date", label: "Date (Latest first)" },
  { value: "time", label: "Time (Earliest first)" },
  { value: "-time", label: "Time (Latest first)" },
];

interface ContentToolbarProps {
  searchPlaceholder: string;
  search: string;
  status: string;
  sortBy: string;
  zone?: string;
  onSearch: (value: string) => void;
  onStatusChange: (value: string) => void;
  onSortChange: (value: string) => void;
  /** Only campus shows have a zone. */
  onZoneChange?: (value: string) => void;
}

/** Search, filters and sort. On phones the search takes a row of its own. */
export function ContentToolbar({
  searchPlaceholder,
  search,
  status,
  sortBy,
  zone = "",
  onSearch,
  onStatusChange,
  onSortChange,
  onZoneChange,
}: ContentToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      <SearchBar
        size="md"
        showButton={false}
        placeholder={searchPlaceholder}
        value={search}
        onSearch={onSearch}
        className="basis-full sm:max-w-xs sm:basis-auto"
      />
      <FilterSelect
        label="Status"
        value={status}
        emptyLabel="All"
        options={STATUS_OPTIONS}
        onChange={onStatusChange}
      />
      {onZoneChange && (
        <FilterSelect
          label="Zone"
          value={zone}
          emptyLabel="All zones"
          options={ZONE_OPTIONS}
          onChange={onZoneChange}
        />
      )}
      <FilterSelect
        label="Sort"
        value={sortBy}
        emptyLabel="Default"
        options={SORT_OPTIONS}
        onChange={onSortChange}
      />
    </div>
  );
}
