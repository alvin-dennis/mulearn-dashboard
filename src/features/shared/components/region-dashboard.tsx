"use client";

import { Download } from "lucide-react";
import { type ReactNode, useState } from "react";
import type { BarListItem } from "@/components/ui/bar-list";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatPanel } from "@/components/ui/stat-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  RegionCollege,
  RegionDetails,
  RegionLevel,
  RegionList,
  RegionQuery,
  RegionStudent,
} from "../types/region.types";
import { ChartCard } from "./chart-card";
import { CollegesTable, StudentsTable } from "./region-tables";

type ListTab = "students" | "colleges";

interface RegionDashboardProps {
  kind: "Zone" | "District";
  leadLabel: string;
  karmaLabel: string;
  details: RegionQuery<RegionDetails>;
  /** Extra text after the lead's name, e.g. the district's zone. */
  place?: string;
  /** The top districts or campuses, left of the level chart. */
  top: ReactNode;
  levels: RegionQuery<RegionLevel[]>;
  students: RegionList<RegionStudent>;
  colleges: RegionList<RegionCollege>;
  defaultTab: ListTab;
}

/** One bar per level. The API can send a level more than once. */
function toLevelBars(levels: RegionLevel[]): BarListItem[] {
  const counts = new Map<number, number>();
  for (const { level_order, students_count } of levels) {
    counts.set(level_order, (counts.get(level_order) ?? 0) + students_count);
  }
  return [...counts]
    .sort(([a], [b]) => a - b)
    .map(([level, value]) => ({
      key: String(level),
      label: `Level ${level}`,
      value,
    }));
}

/** The zonal and district dashboards, which differ only in their data. */
export function RegionDashboard({
  kind,
  leadLabel,
  karmaLabel,
  details,
  place,
  top,
  levels,
  students,
  colleges,
  defaultTab,
}: RegionDashboardProps) {
  const [tab, setTab] = useState<ListTab>(defaultTab);
  const region = details.data;
  const activeList = tab === "students" ? students : colleges;
  const studentCount = students.query.data?.pagination?.count;
  const collegeCount = colleges.query.data?.pagination?.count;
  // Some names already end in "Zone" or "District".
  const name = region?.name.replace(new RegExp(`\\s+${kind}$`, "i"), "");

  return (
    <div className="space-y-5">
      <PageHeader
        title={
          <>
            {name && `${name} `}
            <span className="text-brand-blue">
              {name ? kind : `${kind === "Zone" ? "Zonal" : kind} dashboard`}
            </span>
          </>
        }
        description={
          region &&
          [`${leadLabel}: ${region.lead ?? "Not assigned"}`, place]
            .filter(Boolean)
            .join(" · ")
        }
        action={
          <Button
            className="self-start"
            disabled={activeList.isExporting}
            onClick={() => activeList.onExport()}
          >
            <Download className="size-4" aria-hidden="true" />
            {activeList.isExporting ? "Exporting…" : `Export ${tab} CSV`}
          </Button>
        }
      />

      {region ? (
        <StatPanel
          label={`${kind} in numbers`}
          stats={[
            {
              label: "Rank",
              value: region.rank == null ? "-" : `#${region.rank}`,
            },
            {
              label: karmaLabel,
              value: region.karma?.toLocaleString() ?? "-",
            },
            {
              label: "Total Members",
              value: region.totalMembers.toLocaleString(),
            },
            {
              label: "Active This Month",
              value: region.activeMembers.toLocaleString(),
            },
          ]}
        />
      ) : details.isLoading ? (
        <Skeleton className="h-28 w-full rounded-3xl" />
      ) : (
        <QueryErrorState
          title={`Couldn't load your ${kind.toLowerCase()}`}
          error={details.error}
          onRetry={() => details.refetch()}
        />
      )}

      <div className="grid items-start gap-4 lg:grid-cols-2">
        {top}
        <ChartCard
          title="Student Level Distribution"
          description="How many students are at each level"
          items={levels.data && toLevelBars(levels.data)}
          error={levels.error}
          onRetry={() => levels.refetch()}
          emptyTitle="No levels yet"
          emptyDescription="Students show up here once they reach a level."
        />
      </div>

      <Tabs
        value={tab}
        onValueChange={(value) => setTab(value as ListTab)}
        className="gap-4"
      >
        <TabsList>
          <TabsTrigger value="students">
            Students
            {studentCount !== undefined &&
              ` (${studentCount.toLocaleString()})`}
          </TabsTrigger>
          <TabsTrigger value="colleges">
            Colleges
            {collegeCount !== undefined &&
              ` (${collegeCount.toLocaleString()})`}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="students">
          <StudentsTable list={students} />
        </TabsContent>
        <TabsContent value="colleges">
          <CollegesTable list={colleges} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
