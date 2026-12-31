/**
 * µJourney Tab Component
 *
 * 📍 src/features/profile/components/mu-voyage.tsx
 *
 * The member's levels along the same path as the µJourney page. Picking a
 * badge lists that level's tasks in the shared table.
 */

"use client";

import { ExternalLink, Target, Zap } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { NumberedPagination } from "@/components/dashboard/table/numbered-pagination";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { LevelMap } from "@/features/mujourney/components/LevelMap";
import { describeLevel } from "@/features/mujourney/utils/journey-tasks";
import type { UserLevelsData } from "../schemas";

interface MuVoyageProps {
  userLevels?: UserLevelsData;
  currentLevel: number;
  isLoading?: boolean;
  isOwnProfile?: boolean;
}

const COLUMNS = [
  { column: "title", Label: "Task", isSortable: false },
  { column: "hashtag", Label: "Hashtag", isSortable: false },
  { column: "karma", Label: "Karma", isSortable: false },
  { column: "status", Label: "Status", isSortable: false },
];

const NOOP = () => {};

function renderCell(column: string, row: Data) {
  switch (column) {
    case "title":
      return (
        <span className="font-medium text-foreground wrap-anywhere">
          {row.title}
        </span>
      );
    case "hashtag":
      return (
        <span className="inline-flex items-center gap-2 break-all">
          {row.hashtag || "-"}
          {row.link && (
            <a
              href={String(row.link)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${row.title} on Discord, in a new tab`}
              className="shrink-0 rounded-full p-1 text-brand-blue hover:bg-muted"
            >
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          )}
        </span>
      );
    case "karma":
      return (
        <Badge variant="warning" className="gap-1">
          <Zap className="size-3" aria-hidden="true" />
          {Number(row.karma).toLocaleString()}
        </Badge>
      );
    default:
      return (
        <Badge variant={row.completed ? "success" : "secondary"}>
          {row.completed ? "Done" : "Not started"}
        </Badge>
      );
  }
}

export function MuVoyage({
  userLevels,
  currentLevel,
  isLoading,
  isOwnProfile = false,
}: MuVoyageProps) {
  const [pickedKey, setPickedKey] = useState<string>();
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-40 w-full rounded-3xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  // Levels without tasks have nothing to show or complete.
  const levels = (userLevels ?? [])
    .filter((level) => level.tasks.length > 0)
    .map((level) => {
      const done = level.tasks.filter((task) => task.completed);
      return {
        ...describeLevel(level.name),
        tasks: level.tasks,
        doneCount: done.length,
        goalKarma: level.karma,
        doneKarma: done.reduce((sum, task) => sum + task.karma, 0),
        totalKarma: level.tasks.reduce((sum, task) => sum + task.karma, 0),
      };
    });

  const active =
    levels.find((level) => level.key === pickedKey) ??
    levels.find((level) => level.order === currentLevel) ??
    levels.find((level) => level.doneCount < level.tasks.length) ??
    levels[0];

  if (!active) {
    return (
      <div className="rounded-2xl border border-border bg-card">
        <StateDisplay
          variant="no-tasks"
          size="sm"
          titleAs="h2"
          title="No levels to show yet"
          description="Levels and their tasks appear here as tasks are completed."
          action={
            isOwnProfile ? (
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/mujourney">Find a task</Link>
              </Button>
            ) : undefined
          }
        />
      </div>
    );
  }

  const percent = Math.round((active.doneCount / active.tasks.length) * 100);
  const karmaLeft = Math.max(active.goalKarma - active.doneKarma, 0);

  const totalPages = Math.ceil(active.tasks.length / perPage);
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * perPage;
  const rows: Data[] = active.tasks
    .slice(start, start + perPage)
    .map((task, index) => ({
      id: `${active.key}-${start + index}`,
      title: task.task_name,
      hashtag: task.hashtag,
      link: task.discord_link,
      karma: task.karma,
      completed: task.completed,
    }));

  return (
    <div className="flex flex-col gap-4">
      <LevelMap
        levels={levels}
        activeKey={active.key}
        userLevel={currentLevel}
        onSelect={(key) => {
          setPickedKey(key);
          setPage(1);
        }}
      />

      <section
        aria-label={`${active.title} tasks`}
        className="flex-1 rounded-2xl border border-border bg-card p-4 sm:p-5"
      >
        <div className="mb-4 space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="text-base font-semibold text-foreground">
              {active.title} · {active.doneKarma.toLocaleString()} /{" "}
              {active.totalKarma.toLocaleString()} karma
            </h2>
            <p className="text-sm text-muted-foreground">
              {active.doneCount} of {active.tasks.length} tasks done · {percent}
              % complete
            </p>
          </div>
          <div
            aria-hidden="true"
            className="h-2 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-brand-blue"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Target className="size-3.5 shrink-0" aria-hidden="true" />
            Goal: {active.goalKarma.toLocaleString()} karma.{" "}
            {karmaLeft > 0
              ? `${karmaLeft.toLocaleString()} to go.`
              : "Goal reached."}
          </p>
        </div>

        <Table
          rows={rows}
          page={currentPage}
          perPage={perPage}
          columnOrder={COLUMNS}
          slNoCellClassName="hidden"
          customCellRender={renderCell}
        >
          <THead
            columnOrder={COLUMNS}
            onIconClick={NOOP}
            action={false}
            slNoClassName="hidden"
          />
          <NumberedPagination
            currentPage={currentPage}
            totalCount={active.tasks.length}
            perPage={perPage}
            onPageChange={setPage}
            onPerPageChange={(value) => {
              setPerPage(value);
              setPage(1);
            }}
          />
        </Table>
      </section>
    </div>
  );
}
