/**
 * Karma History Tab Component
 *
 * 📍 src/features/profile/components/karma-history.tsx
 *
 * Every karma award in the shared table, in the API's order. The API returns
 * the whole log at once, so the pages are cut here.
 */

"use client";

import { Zap } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { NumberedPagination } from "@/components/dashboard/table/numbered-pagination";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StateDisplay } from "@/components/ui/state-display";
import { formatShortDate } from "@/lib/datetime";
import type { UserLogData } from "../schemas";
import { parseLogDate } from "../utils/activity.utils";

interface KarmaHistoryProps {
  userLog?: UserLogData;
  isLoading?: boolean;
  isOwnProfile?: boolean;
}

const COLUMNS = [
  { column: "title", Label: "Task", isSortable: false },
  { column: "karma", Label: "Karma", isSortable: false },
  { column: "date", Label: "Date", isSortable: false },
  { column: "when", Label: "When", isSortable: false },
];

const NOOP = () => {};

function plural(count: number, unit: string): string {
  return `${count} ${unit}${count === 1 ? "" : "s"} ago`;
}

function formatRelativeTime(date: Date | null | undefined): string {
  if (!date) return "-";
  const days = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return plural(days, "day");
  if (days < 30) return plural(Math.floor(days / 7), "week");
  if (days < 365) return plural(Math.floor(days / 30), "month");
  return plural(Math.floor(days / 365), "year");
}

function renderCell(column: string, row: Data) {
  if (column === "title") {
    return (
      <span className="font-medium text-foreground wrap-anywhere">
        {row.title}
      </span>
    );
  }
  if (column === "karma") {
    return (
      <Badge variant="warning" className="gap-1">
        <Zap className="size-3" aria-hidden="true" />
        {Number(row.karma).toLocaleString()}
      </Badge>
    );
  }
  return (
    <span className="whitespace-nowrap text-muted-foreground">
      {row[column]}
    </span>
  );
}

export function KarmaHistory({
  userLog,
  isLoading,
  isOwnProfile = false,
}: KarmaHistoryProps) {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const log = userLog ?? [];

  if (!isLoading && log.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card">
        <StateDisplay
          variant="no-tasks"
          size="sm"
          titleAs="h2"
          title="No karma earned yet"
          description="Karma from approved tasks and events is listed here."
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

  // The log can shrink on a refetch, so the page is kept in range.
  const totalPages = Math.max(Math.ceil(log.length / perPage), 1);
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * perPage;
  const rows: Data[] = log
    .slice(start, start + perPage)
    .map((entry, index) => ({
      // One task can be awarded twice at the same moment, so the position is
      // part of the id.
      id: `${start + index}-${entry.created_date}`,
      title: entry.task_name,
      karma: entry.karma,
      date: formatShortDate(parseLogDate(entry.created_date)?.toISOString()),
      when: formatRelativeTime(parseLogDate(entry.created_date)),
    }));

  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <h2 className="mb-3 text-base font-semibold text-foreground">
        Karma History
      </h2>
      <Table
        rows={rows}
        isLoading={isLoading}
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
          totalCount={log.length}
          perPage={perPage}
          onPageChange={setPage}
          onPerPageChange={(value) => {
            setPerPage(value);
            setPage(1);
          }}
        />
      </Table>
    </div>
  );
}
