"use client";

import Link from "next/link";
import { useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Table from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Button } from "@/components/ui/button";
import { StateDisplay } from "@/components/ui/state-display";
import {
  useInternTasks,
  useMonthlyReviewHistory,
  useTimesheetHistory,
} from "../hooks/use-intern";
import type { TInternTask } from "../types";
import { formatDateWithTime } from "../utils/intern-helpers";
import {
  ActivityDetailDialog,
  getActivityBadge,
  monthlyReviewToActivity,
  timesheetToActivity,
  type UnifiedActivity,
} from "./activity-detail-dialog";
import { TaskKarmaChip } from "./task-state-badge";

const RECENT_COUNT = 6;

const COLUMNS = [
  { column: "title", Label: "Activity", isSortable: false },
  { column: "submitted", Label: "Submitted", isSortable: false },
  { column: "status", Label: "Status", isSortable: false },
];

export function QuestLog() {
  const timesheetQuery = useTimesheetHistory({ page: 1, perPage: 20 });
  const reviewQuery = useMonthlyReviewHistory({ page: 1, perPage: 20 });
  const taskQuery = useInternTasks({ page: 1, perPage: 100 });

  const [selectedItem, setSelectedItem] = useState<UnifiedActivity | null>(
    null,
  );

  const queries = [timesheetQuery, reviewQuery, taskQuery];
  const isLoading = queries.some((query) => query.isLoading);
  const failed = queries.filter((query) => query.error && !query.data);

  const timesheets = timesheetQuery.data?.data || [];
  const reviews = reviewQuery.data?.data || [];
  const tasks = taskQuery.data?.data || [];
  const completedTasks = tasks.filter((t) => t.status === "COMPLETED");

  const recentActivities: UnifiedActivity[] = [
    ...timesheets.map((ts) => timesheetToActivity(ts)),
    ...reviews.map((mr) => monthlyReviewToActivity(mr)),
    ...completedTasks.map(
      (task): UnifiedActivity => ({
        id: task.id,
        type: "completed_task",
        title: `Task Completed: ${task.title}`,
        description: task.description || "",
        dateStr: formatDateWithTime(task.updated_at || task.created_at),
        rawDate: task.updated_at
          ? new Date(task.updated_at)
          : new Date(task.created_at),
        status: "COMPLETED",
        karma: task.karma_awarded ?? 0,
        raw: task,
      }),
    ),
  ]
    .sort((a, b) => b.rawDate.getTime() - a.rawDate.getTime())
    .slice(0, RECENT_COUNT);

  const rowId = (activity: UnifiedActivity) =>
    `${activity.type}-${activity.id}`;
  const isEmpty =
    !isLoading && failed.length === 0 && recentActivities.length === 0;

  return (
    <section aria-label="Recent activities" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl font-bold text-foreground">
          Recent activities
        </h2>
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/intern/quest-log">View History</Link>
        </Button>
      </div>

      {isEmpty ? (
        <StateDisplay
          variant="no-tasks"
          size="sm"
          title="No recent activity"
          description="Submit a timesheet or a task and it shows up."
          action={
            <Button asChild size="sm">
              <Link href="/dashboard/intern/timesheet">Timesheet</Link>
            </Button>
          }
        />
      ) : (
        <Table
          rows={recentActivities.map((activity) => ({
            id: rowId(activity),
            title: activity.title,
          }))}
          isLoading={isLoading}
          error={failed[0]?.error}
          onRetry={() => {
            for (const query of failed) query.refetch();
          }}
          page={1}
          perPage={RECENT_COUNT}
          columnOrder={COLUMNS}
          slNoCellClassName="hidden"
          customCellRender={(column, row) => {
            const activity = recentActivities.find(
              (item) => rowId(item) === row.id,
            );
            if (!activity) return null;
            switch (column) {
              case "title":
                return (
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => setSelectedItem(activity)}
                      className="cursor-pointer rounded text-left font-medium text-foreground underline-offset-4 outline-none wrap-anywhere hover:text-brand-blue hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {activity.title}
                    </button>
                    {activity.type === "completed_task" && (
                      <div>
                        <TaskKarmaChip task={activity.raw as TInternTask} />
                      </div>
                    )}
                  </div>
                );
              case "submitted":
                return (
                  <span className="text-muted-foreground">
                    {activity.dateStr}
                  </span>
                );
              default:
                return getActivityBadge(activity);
            }
          }}
        >
          <THead
            columnOrder={COLUMNS}
            onIconClick={() => {}}
            action={false}
            slNoClassName="hidden"
          />
          {null}
          <Blank />
        </Table>
      )}

      <ActivityDetailDialog
        selectedItem={selectedItem}
        onClose={() => setSelectedItem(null)}
      />
    </section>
  );
}
