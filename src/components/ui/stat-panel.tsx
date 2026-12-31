/**
 * Stat Panel
 *
 * 📍 src/components/ui/stat-panel.tsx
 *
 * Three, four or seven number cards on a pale blue panel. Each has its number on the
 * left and, if given, a picture of it on the right.
 */

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface StatPanelItem {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  /** A StatIcon, a badge image or a small chart. */
  visual?: ReactNode;
}

interface StatPanelProps {
  /** Names the panel for screen readers. */
  label: string;
  stats: StatPanelItem[];
}

export function StatIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
      <Icon className="size-5" aria-hidden="true" />
    </div>
  );
}

export function StatPanel({ label, stats }: StatPanelProps) {
  return (
    <section
      aria-label={label}
      className="@container rounded-3xl bg-brand-blue/10 p-2 sm:p-3"
    >
      {/* Sized by this panel, not the screen, since the sidebar varies. */}
      <dl
        className={cn(
          "grid grid-cols-2 gap-2",
          stats.length === 3 ? "@xl:grid-cols-3" : "@3xl:grid-cols-4",
          stats.length > 4 ? "@5xl:grid-cols-7" : "sm:gap-3",
        )}
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={cn(
              "flex min-w-0 flex-col rounded-2xl bg-card p-3 sm:p-4",
              // Two per row on phones, so a third card fills its own row.
              stats.length === 3 && "last:col-span-2 @xl:last:col-span-1",
            )}
          >
            <dt className="order-2 text-sm font-semibold text-foreground">
              {stat.label}
            </dt>
            <dd
              className={cn(
                "order-1 mb-1 flex items-center justify-between gap-1",
                stat.visual && "min-h-14",
              )}
            >
              <span
                className={cn(
                  "min-w-0 font-display text-xl font-bold text-brand-blue wrap-anywhere",
                  stats.length <= 4 && "sm:text-2xl",
                )}
              >
                {stat.value}
              </span>
              {stat.visual}
            </dd>
            {stat.detail && (
              <dd className="order-3 text-xs text-muted-foreground">
                {stat.detail}
              </dd>
            )}
          </div>
        ))}
      </dl>
    </section>
  );
}
