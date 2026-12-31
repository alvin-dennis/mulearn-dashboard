"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Shows a long list a few items at a time, so its card never grows. */
export function useCardPages<T>(items: T[], size: number) {
  const [requestedPage, setPage] = useState(0);
  const pageCount = Math.max(Math.ceil(items.length / size), 1);
  // Removing items can leave fewer pages than the one being viewed.
  const page = Math.min(requestedPage, pageCount - 1);
  const start = page * size;

  return {
    visible: items.slice(start, start + size),
    pager: {
      page,
      pageCount,
      start,
      end: Math.min(start + size, items.length),
      total: items.length,
      onPageChange: setPage,
    },
  };
}

type CardPagerProps = ReturnType<typeof useCardPages>["pager"] & {
  /** What is being paged, for screen readers. */
  label: string;
};

export function CardPager({
  label,
  page,
  pageCount,
  start,
  end,
  total,
  onPageChange,
}: CardPagerProps) {
  if (pageCount === 1) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p
        className="text-sm text-muted-foreground tabular-nums"
        aria-live="polite"
      >
        {start + 1}–{end} of {total.toLocaleString()}
      </p>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page === 0}
          onClick={() => onPageChange(page - 1)}
        >
          Previous<span className="sr-only"> {label}</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page === pageCount - 1}
          onClick={() => onPageChange(page + 1)}
        >
          Next<span className="sr-only"> {label}</span>
        </Button>
      </div>
    </div>
  );
}
