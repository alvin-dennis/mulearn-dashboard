/**
 * Bar List
 *
 * 📍 src/components/ui/bar-list.tsx
 *
 * A bar chart as a list: a label, its bar and its value on one row. Every
 * value is printed, so nothing depends on hovering. Bars take the chip colours
 * in turn: the chip's tint is the track and its text colour is the bar.
 */

import type { ReactNode } from "react";
import { chipColor } from "@/lib/chip-colors";
import { cn } from "@/lib/utils";

export interface BarListItem {
  key: string;
  label: ReactNode;
  value: number;
  /** Small text under the label, e.g. "12 members". */
  detail?: ReactNode;
}

interface BarListProps {
  /** Names the chart for screen readers. */
  label: string;
  items: BarListItem[];
  /** The value of a full bar. The largest item unless set. */
  max?: number;
}

export function BarList({
  label,
  items,
  max = Math.max(...items.map((item) => item.value), 0),
}: BarListProps) {
  return (
    <ul aria-label={label} className="space-y-3">
      {items.map(({ key, label: name, value, detail }, index) => (
        <li
          key={key}
          className="grid grid-cols-[minmax(0,7rem)_1fr_auto] items-center gap-3 text-sm sm:grid-cols-[minmax(0,9rem)_1fr_auto]"
        >
          <span className="min-w-0">
            <span className="block text-foreground wrap-anywhere">{name}</span>
            {detail && (
              <span className="block text-xs text-muted-foreground">
                {detail}
              </span>
            )}
          </span>
          <span
            aria-hidden="true"
            className={cn("h-3 overflow-hidden rounded-full", chipColor(index))}
          >
            <span
              className="block h-full rounded-full bg-current"
              style={{ width: `${max > 0 ? (value / max) * 100 : 0}%` }}
            />
          </span>
          <span className="min-w-10 text-right font-semibold text-foreground tabular-nums">
            {value.toLocaleString()}
          </span>
        </li>
      ))}
    </ul>
  );
}
