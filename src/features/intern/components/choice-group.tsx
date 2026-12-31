"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

interface ChoiceGroupProps {
  legend: string;
  /** Hides the legend when a heading above already says it. */
  isLegendHidden?: boolean;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  /** Grid columns for the choices. */
  className?: string;
}

/** Pick one of a few choices, all visible at once. */
export function ChoiceGroup({
  legend,
  isLegendHidden = false,
  options,
  value,
  onChange,
  className,
}: ChoiceGroupProps) {
  const name = useId();
  return (
    <fieldset className="min-w-0 space-y-2">
      <legend
        className={cn(
          "text-sm font-medium text-foreground",
          isLegendHidden && "sr-only",
        )}
      >
        {legend}
      </legend>
      <div className={cn("grid gap-2", className)}>
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground hover:border-brand-blue/50 has-checked:border-brand-blue has-checked:bg-brand-blue/10 has-checked:font-semibold has-focus-visible:ring-2 has-focus-visible:ring-ring"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
