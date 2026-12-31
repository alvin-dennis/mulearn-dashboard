"use client";

import { useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import Table from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { BarList, type BarListItem } from "@/components/ui/bar-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toCounts } from "../lib/click-counts";

interface BarsCardProps {
  title: string;
  items: BarListItem[];
  /** How many bars show at a time. */
  limit?: number;
  /** For days, oldest first: starts at the latest and pages back in time. */
  isTimeline?: boolean;
}

/** A bar chart card that pages through its bars, so it never grows. */
export function BarsCard({
  title,
  items,
  limit = 5,
  isTimeline = false,
}: BarsCardProps) {
  const [requestedPage, setPage] = useState(0);
  const total = items.length;
  const pageCount = Math.max(Math.ceil(total / limit), 1);
  // A refresh can leave fewer pages than the one being viewed.
  const page = Math.min(requestedPage, pageCount - 1);
  const start = isTimeline
    ? Math.max(total - (page + 1) * limit, 0)
    : page * limit;
  const end = isTimeline
    ? total - page * limit
    : Math.min(start + limit, total);
  // One scale for every page, so bars can be compared across them.
  const max = items.reduce((top, { value }) => Math.max(top, value), 0);

  return (
    <Card className="min-w-0 gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        <BarList label={title} items={items.slice(start, end)} max={max} />
        {pageCount > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p
              className="text-sm text-muted-foreground tabular-nums"
              aria-live="polite"
            >
              {isTimeline
                ? `Days ${start + 1}–${end} of ${total.toLocaleString()}`
                : `${start + 1}–${end} of ${total.toLocaleString()}`}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === (isTimeline ? pageCount - 1 : 0)}
                onClick={() => setPage(isTimeline ? page + 1 : page - 1)}
              >
                {isTimeline ? "Older" : "Previous"}
                <span className="sr-only"> {title}</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page === (isTimeline ? 0 : pageCount - 1)}
                onClick={() => setPage(isTimeline ? page - 1 : page + 1)}
              >
                {isTimeline ? "Newer" : "Next"}
                <span className="sr-only"> {title}</span>
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/** Bars for one name-to-clicks record. */
export function CountBars({
  title,
  data,
}: {
  title: string;
  data: Record<string, number>;
}) {
  return (
    <BarsCard
      title={title}
      items={toCounts(data).map(({ name, clicks, share }) => ({
        key: name,
        // Sources can be full web addresses.
        label: (
          <span className="line-clamp-2" title={name}>
            {name}
          </span>
        ),
        value: clicks,
        detail: share,
      }))}
    />
  );
}

/** The same record as a paged table, for long lists. */
export function CountTable({
  label,
  data,
}: {
  label: string;
  data: Record<string, number>;
}) {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const counts = toCounts(data);
  const columns = [
    { column: "name", Label: label, isSortable: false },
    { column: "clicks", Label: "Clicks", isSortable: false },
    { column: "share", Label: "Percentage", isSortable: false },
  ];

  return (
    <div>
      <Table
        rows={counts
          .slice((page - 1) * perPage, page * perPage)
          .map((count) => ({ ...count, id: count.name }))}
        page={page}
        perPage={perPage}
        columnOrder={columns}
        customCellRender={(column, row) =>
          column === "name" ? (
            <span className="font-semibold text-foreground tabular-nums wrap-anywhere">
              {row.name}
            </span>
          ) : null
        }
      >
        <THead columnOrder={columns} onIconClick={() => {}} action={false} />
        <Pagination
          currentPage={page}
          totalPages={Math.ceil(counts.length / perPage)}
          onPageChange={setPage}
          onPerPageChange={(size) => {
            setPage(1);
            setPerPage(size);
          }}
          perPage={perPage}
          totalCount={counts.length}
        />
        <Blank />
      </Table>
    </div>
  );
}
