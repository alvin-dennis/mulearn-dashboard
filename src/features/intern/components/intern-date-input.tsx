"use client";

import { CustomDateTimePicker } from "@/components/ui/custom-datetime-picker";
import { cn } from "@/lib/utils";

interface InternDateInputProps {
  /** `YYYY-MM-DD`, or "" when empty. */
  value: string;
  onChange: (value: string) => void;
  /** First and last `YYYY-MM-DD` that can be picked. */
  min?: string;
  max?: string;
  disabled?: boolean;
  clearable?: boolean;
  id?: string;
  "aria-label"?: string;
  className?: string;
}

const toLocalDate = (date?: string) =>
  date ? new Date(`${date}T00:00:00`) : undefined;

/** Date picker for the `YYYY-MM-DD` dates the intern API works with. */
export function InternDateInput({
  onChange,
  min,
  max,
  className,
  ...props
}: InternDateInputProps) {
  return (
    <CustomDateTimePicker
      {...props}
      hideTime
      minDate={toLocalDate(min)}
      maxDate={toLocalDate(max)}
      onChange={(value) => onChange(value.slice(0, 10))}
      className={cn("min-h-10", className)}
    />
  );
}
