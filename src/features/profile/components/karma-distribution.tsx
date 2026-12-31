/**
 * Karma Distribution Chart Component
 *
 * 📍 src/features/profile/components/karma-distribution.tsx
 *
 * Bars of karma broken down from the API's nested `karma_distribution` object:
 * interest groups, events, intern and general. No derived buckets, just what
 * the API reports, largest first.
 */

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BarList } from "@/components/ui/bar-list";
import { Button } from "@/components/ui/button";
import { StateDisplay } from "@/components/ui/state-display";
import type { UserProfile } from "../schemas";

interface KarmaDistributionProps {
  profile: UserProfile;
  isOwnProfile?: boolean;
}

/** Rows shown before "Show all". */
const COLLAPSED_ROWS = 6;

export function KarmaDistribution({
  profile,
  isOwnProfile = false,
}: KarmaDistributionProps) {
  const [showAll, setShowAll] = useState(false);

  const rows = useMemo(() => {
    // karma_distribution is optional in the schema (may be absent for some users)
    const kd = profile.karma_distribution;
    if (!kd) return [];

    return [
      ...kd.ig.map((ig) => ({
        id: `ig-${ig.ig_id}`,
        name: ig.ig_name,
        value: ig.karma,
      })),
      ...kd.events.map((event) => ({
        id: `event-${event.event_id}`,
        name: event.event_title,
        value: event.karma,
      })),
      { id: "intern", name: "Intern Task", value: kd.intern.karma },
      ...kd.general.map((general) => ({
        id: `general-${general.category}`,
        name: general.category,
        value: general.karma,
      })),
    ]
      .filter((row) => row.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [profile.karma_distribution]);

  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const visibleRows = showAll ? rows : rows.slice(0, COLLAPSED_ROWS);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-base font-semibold text-foreground">
          Karma Distribution
        </h2>
        {rows.length > 0 && (
          <p className="text-sm text-muted-foreground">
            {total.toLocaleString()} karma in total
          </p>
        )}
      </div>

      {rows.length === 0 ? (
        <StateDisplay
          variant="no-tasks"
          size="sm"
          titleAs="h3"
          title="No karma to break down yet"
          description="Karma is grouped here by interest group, event and task type."
          action={
            isOwnProfile ? (
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/mujourney">Find a task</Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <BarList
          label="Karma Distribution"
          items={visibleRows.map((row) => ({
            key: row.id,
            label: row.name,
            value: row.value,
            detail: `${Math.round((row.value / total) * 100)}%`,
          }))}
        />
      )}

      {rows.length > COLLAPSED_ROWS && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-4"
          aria-expanded={showAll}
          onClick={() => setShowAll((current) => !current)}
        >
          {showAll ? "Show less" : `Show all ${rows.length}`}
        </Button>
      )}
    </div>
  );
}
