"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatDate } from "../lib/format";
import type { Option } from "../lib/labels";
import { DatePicker } from "./date-picker";
import { FilterSelect } from "./filter-select";

export type MoreFilterKey = "ig_id" | "date_from" | "date_to";

interface MoreFiltersProps {
  values: Record<MoreFilterKey, string>;
  igs: Option[];
  onChange: (key: MoreFilterKey, value: string) => void;
}

/** The filters reviewers need less often, in a side panel. */
export function MoreFilters({ values, igs, onChange }: MoreFiltersProps) {
  const count = Object.values(values).filter(Boolean).length;
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">
          <SlidersHorizontal />
          More filters{count > 0 && ` · ${count}`}
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader className="border-b border-border p-6 pr-14">
          <SheetTitle className="text-lg">More filters</SheetTitle>
          <SheetDescription>The list updates as you choose.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-5 overflow-y-auto px-6">
          <div className="space-y-2">
            <p className="text-sm font-medium">Interest group</p>
            <FilterSelect
              label="Interest group"
              allLabel="All interest groups"
              className="sm:w-full"
              value={values.ig_id}
              onChange={(value) => onChange("ig_id", value)}
              options={igs}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="review-date-from">Submitted from</Label>
            <DatePicker
              id="review-date-from"
              label="Submitted from"
              value={values.date_from}
              max={values.date_to}
              onChange={(value) => onChange("date_from", value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="review-date-to">Submitted until</Label>
            <DatePicker
              id="review-date-to"
              label="Submitted until"
              value={values.date_to}
              min={values.date_from}
              onChange={(value) => onChange("date_to", value)}
            />
          </div>
        </div>
        <SheetFooter className="border-t border-border p-6">
          <SheetClose asChild>
            <Button>Show submissions</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

/** What the side panel has set, each removable without opening it. */
export function FilterChips({ values, igs, onChange }: MoreFiltersProps) {
  const chips = [
    {
      key: "ig_id" as const,
      label: igs.find((ig) => ig.value === values.ig_id)?.label,
    },
    {
      key: "date_from" as const,
      label: `From ${formatDate(values.date_from)}`,
    },
    { key: "date_to" as const, label: `Until ${formatDate(values.date_to)}` },
  ].filter(({ key }) => values[key]);

  return chips.map(({ key, label }) => (
    <Button
      key={key}
      variant="secondary"
      size="sm"
      aria-label={`Remove filter: ${label}`}
      onClick={() => onChange(key, "")}
    >
      {label}
      <X />
    </Button>
  ));
}
