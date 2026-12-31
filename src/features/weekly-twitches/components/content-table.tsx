"use client";

import type { ReactElement } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { formatContentDate } from "../lib/format-date";
import { formatTime } from "../lib/format-time";
import type { ContentStatus } from "../schemas";
import { ContentStatusBadge } from "./content-status-badge";
import { MediaCard, MediaCardSkeleton } from "./media-card";

interface ContentRow {
  id: string;
  date: string;
  time?: string | null;
  status: ContentStatus;
}

interface ContentTableProps<T extends ContentRow> {
  items: T[];
  getTitle: (item: T) => string;
  titleLabel: string;
  /** The other columns' values, as one line on a phone card. */
  getCardSubtitle: (item: T) => string;
  /** Columns between the title and the date. */
  columns: {
    column: string;
    Label: string;
    render: (item: T) => ReactElement;
  }[];
  isLoading: boolean;
  error?: unknown;
  onRetry: () => void;
  page: number;
  perPage: number;
  totalPages: number;
  totalCount?: number;
  onPageChange: (page: number) => void;
  onOpen: (item: T) => void;
}

const NOOP = () => {};
const SKELETONS = Array.from({ length: 6 }, (_, i) => `skeleton-${i}`);

/** Episodes and sessions without a poster: a table, or cards on phones. */
export function ContentTable<T extends ContentRow>({
  items,
  getTitle,
  titleLabel,
  getCardSubtitle,
  columns,
  isLoading,
  error,
  onRetry,
  page,
  perPage,
  totalPages,
  totalCount,
  onPageChange,
  onOpen,
}: ContentTableProps<T>) {
  const columnOrder = [
    { column: "title", Label: titleLabel, isSortable: false },
    ...columns.map(({ column, Label }) => ({
      column,
      Label,
      isSortable: false,
    })),
    { column: "date", Label: "Date", isSortable: false },
    { column: "status", Label: "Status", isSortable: false },
  ];
  const rows: Data[] = items.map((item, index) => ({
    id: item.id,
    index,
    title: getTitle(item),
  }));

  const renderCell = (column: string, row: Data) => {
    const item = items[Number(row.index)];
    if (!item) return null;
    if (column === "title") {
      return <span className="font-semibold text-foreground">{row.title}</span>;
    }
    if (column === "date") {
      return (
        <span>
          {[formatContentDate(item.date), formatTime(item.time)]
            .filter(Boolean)
            .join(", ")}
        </span>
      );
    }
    if (column === "status") return <ContentStatusBadge status={item.status} />;
    return columns.find((c) => c.column === column)?.render(item) ?? null;
  };

  if (error && items.length === 0 && !isLoading) {
    return (
      <QueryErrorState
        title="Couldn't load this list"
        error={error}
        onRetry={onRetry}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Phones: two cards per row, like Office Hours. */}
      <div className="grid grid-cols-2 gap-3 sm:hidden">
        {isLoading
          ? SKELETONS.map((key) => <MediaCardSkeleton key={key} />)
          : items.map((item) => (
              <MediaCard
                key={item.id}
                id={item.id}
                title={getTitle(item)}
                subtitle={getCardSubtitle(item)}
                date={item.date}
                time={item.time}
                status={item.status}
                onClick={() => onOpen(item)}
              />
            ))}
      </div>

      <div className="hidden sm:block">
        <Table
          rows={rows}
          isLoading={isLoading}
          page={page}
          perPage={perPage}
          columnOrder={columnOrder}
          slNoCellClassName="hidden"
          id={["id"]}
          customCellRender={renderCell}
          customActionRender={(row) => (
            <Button
              variant="outline"
              size="sm"
              aria-label={`View details: ${row.title}`}
              onClick={() => onOpen(items[Number(row.index)])}
            >
              View details
            </Button>
          )}
        >
          <THead
            columnOrder={columnOrder}
            onIconClick={NOOP}
            action
            slNoClassName="hidden"
          />
          {null}
        </Table>
      </div>

      {!isLoading && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          perPage={perPage}
          totalCount={totalCount}
          currentPageCount={items.length}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
