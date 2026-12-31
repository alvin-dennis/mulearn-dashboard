"use client";

import { ChevronDown, X } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useZoneDropdown } from "@/features/manage-locations/hooks";
import {
  useAffiliations,
  useCountriesDropdown,
  useStatesDropdown,
} from "@/features/organizations/hooks";
import type { useSearchCampuses } from "../hooks";
import type { CampusSortBy, SearchType } from "../schemas";

const TYPES = [
  { label: "College", value: "college" },
  { label: "School", value: "school" },
];

// The API sorts high to low when the name starts with a minus.
const SORTS: { label: string; value: CampusSortBy }[] = [
  { label: "Sort: Karma (High to Low)", value: "-karma" },
  { label: "Sort: Karma (Low to High)", value: "karma" },
  { label: "Sort: Members (High to Low)", value: "-user_count" },
  { label: "Sort: Members (Low to High)", value: "user_count" },
];

type CampusFiltersProps = Pick<
  ReturnType<typeof useSearchCampuses>,
  | "filters"
  | "setFilters"
  | "searchType"
  | "setSearchType"
  | "total"
  | "isLoading"
>;

/** The Filters button, the sort, and a chip for each filter in use. */
export function CampusFilters({
  filters,
  setFilters,
  searchType,
  setSearchType,
  total,
  isLoading,
}: CampusFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);

  // The options load once they're needed: when the filters open, or straight
  // away when the address already has one, so its chip can show a name.
  const isNeeded =
    isOpen ||
    Boolean(
      filters.countryId ||
        filters.stateId ||
        filters.zoneId ||
        filters.affiliationId,
    );
  const { data: countries = [] } = useCountriesDropdown(isNeeded);
  const { data: states = [] } = useStatesDropdown(isNeeded);
  const { data: zones = [] } = useZoneDropdown(isNeeded);
  const { data: affiliations = [] } = useAffiliations(isNeeded);

  const set = (key: keyof typeof filters) => (value: string) =>
    setFilters({ ...filters, [key]: value || undefined });

  const fields = [
    {
      label: "Filter by",
      allLabel: "Colleges and schools",
      value: searchType ?? "",
      onChange: (value: string) =>
        setSearchType((value || undefined) as SearchType | undefined),
      options: TYPES,
    },
    {
      label: "Country",
      allLabel: "All Countries",
      value: filters.countryId ?? "",
      onChange: set("countryId"),
      options: countries,
    },
    {
      label: "State",
      allLabel: "All States",
      value: filters.stateId ?? "",
      onChange: set("stateId"),
      options: states,
    },
    {
      label: "Zone",
      allLabel: "All Zones",
      value: filters.zoneId ?? "",
      onChange: set("zoneId"),
      options: zones,
    },
    {
      label: "Affiliation",
      allLabel: "All Affiliations",
      value: filters.affiliationId ?? "",
      onChange: set("affiliationId"),
      options: affiliations.map(({ id, title }) => ({
        value: id,
        label: title,
      })),
    },
  ];
  const active = fields.filter((field) => field.value);

  const clearAll = () => {
    setSearchType(undefined);
    setFilters({ sortBy: filters.sortBy });
  };

  return (
    <>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline">
            Filters{active.length > 0 && ` ${active.length}`}
            <ChevronDown />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          side="bottom"
          align="start"
          aria-label="Filters"
          className="w-[min(30rem,calc(100vw-2rem))] space-y-4 rounded-2xl"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.label} className="space-y-1.5">
                <p className="text-sm font-medium text-foreground">
                  {field.label}
                </p>
                <FilterSelect {...field} className="sm:w-full" />
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={active.length === 0}
              onClick={clearAll}
            >
              Clear
            </Button>
            <Button type="button" onClick={() => setIsOpen(false)}>
              {isLoading
                ? "Show results"
                : `Show ${total.toLocaleString()} ${total === 1 ? "result" : "results"}`}
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      <FilterSelect
        label="Sort campuses"
        allLabel="Sort: Default"
        value={filters.sortBy ?? ""}
        onChange={set("sortBy")}
        options={SORTS}
        className="w-auto rounded-full sm:w-auto"
      />

      {active.length > 0 && (
        <div className="flex w-full flex-wrap items-center gap-2">
          {active.map((field) => {
            const name =
              field.options.find((option) => option.value === field.value)
                ?.label ?? field.label;
            return (
              <Badge
                key={field.label}
                variant="secondary"
                className="gap-1 bg-brand-blue/10 pr-1 text-brand-blue"
              >
                {name}
                <button
                  type="button"
                  aria-label={`Remove ${name}`}
                  onClick={() => field.onChange("")}
                  className="cursor-pointer rounded-full p-1 outline-none hover:bg-brand-blue/10 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="size-3" />
                </button>
              </Badge>
            );
          })}
          <Button
            type="button"
            variant="plain"
            size="sm"
            className="text-brand-blue"
            onClick={clearAll}
          >
            Clear all
          </Button>
        </div>
      )}
    </>
  );
}
