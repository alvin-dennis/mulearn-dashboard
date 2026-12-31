"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

// Radix Select refuses an empty item value.
const ALL = "ALL";

interface FilterSelectProps {
  label: string;
  /** "" means no filter. */
  value: string;
  onChange: (value: string) => void;
  options: { label: string; value: string }[];
  allLabel: string;
  className?: string;
}

/** A dropdown that filters a list, with an "all" choice first. */
export function FilterSelect({
  label,
  value,
  onChange,
  options,
  allLabel,
  className,
}: FilterSelectProps) {
  return (
    <Select
      value={value || ALL}
      onValueChange={(v) => onChange(v === ALL ? "" : v)}
    >
      <SelectTrigger
        className={cn("w-full sm:w-48", className)}
        aria-label={label}
      >
        <SelectValue />
      </SelectTrigger>
      {/* Always opens down; a long list scrolls instead of flipping up. */}
      <SelectContent
        side="bottom"
        align="start"
        avoidCollisions={false}
        className="max-h-[min(20rem,var(--radix-select-content-available-height))]"
      >
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
