/**
 * Interest Group Learning Circles
 *
 * 📍 src/features/learning-circle/components/ig-learning-circles.tsx
 *
 * One interest group's circles, in a tab of its detail page. The IG detail
 * response carries no circles, so they come from the circle list filtered by
 * the group (`?ig=<id>`). Search and filters are on the group's full list.
 * Signed-in users only: the circle list answers visitors with a redirect to
 * /login.
 */

"use client";

import Link from "next/link";
import { useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Button } from "@/components/ui/button";
import { StateDisplay } from "@/components/ui/state-display";
import { useCircles } from "../hooks";
import { CircleAction, CircleMembers } from "./circle-parts";

const COLUMNS = [
  { column: "title", Label: "Circle", isSortable: false },
  { column: "org", Label: "Campus", isSortable: false },
  { column: "members", Label: "Members", isSortable: false },
];

const DEFAULT_PER_PAGE = 10;

/** The tab's number, in brackets. Shares its request with the first page. */
export function IgCircleCount({ igId }: { igId: string }) {
  const { data } = useCircles("", 1, { ig: igId, perPage: DEFAULT_PER_PAGE });
  return data ? `(${data.pagination.count.toLocaleString()})` : null;
}

export function IgLearningCircles({ igId }: { igId: string }) {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(DEFAULT_PER_PAGE);
  const { data, isLoading, error, isPlaceholderData, refetch } = useCircles(
    "",
    page,
    { ig: igId, perPage },
  );

  const circles = data?.circles ?? [];
  const pagination = data?.pagination;

  return (
    <section aria-labelledby="ig-learning-circles" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="ig-learning-circles"
          className="text-lg font-bold text-foreground sm:text-xl"
        >
          Learning Circles
        </h2>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/dashboard/interest-groups/${igId}/learning-circles`}>
            View all
          </Link>
        </Button>
      </div>

      {data && circles.length === 0 ? (
        <StateDisplay
          variant="no-results"
          size="sm"
          className="rounded-2xl border border-border bg-card"
          title="No circles in this group yet"
          description="Start the first one and invite three friends."
        />
      ) : (
        <Table
          rows={circles.map(({ id, title }) => ({ id, title })) as Data[]}
          isLoading={isLoading}
          error={error}
          onRetry={() => refetch()}
          page={page}
          perPage={perPage}
          columnOrder={COLUMNS}
          slNoCellClassName="hidden"
          customCellRender={(column, row) => {
            const circle = circles.find((item) => item.id === row.id);
            if (!circle) return null;
            if (column === "title") {
              return (
                <Link
                  href={`/dashboard/learning-circle/${circle.id}`}
                  className="rounded-sm font-semibold text-foreground outline-none wrap-anywhere hover:text-brand-blue focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {circle.title}
                </Link>
              );
            }
            if (column === "org") return <span>{circle.org || "-"}</span>;
            return <CircleMembers circle={circle} />;
          }}
          customActionRender={(row) => {
            const circle = circles.find((item) => item.id === row.id);
            return circle ? <CircleAction circle={circle} /> : null;
          }}
        >
          <THead
            columnOrder={COLUMNS}
            onIconClick={() => {}}
            action
            slNoClassName="hidden"
          />
          {pagination && (
            <Pagination
              currentPage={Math.min(page, pagination.totalPages)}
              totalPages={pagination.totalPages}
              perPage={perPage}
              totalCount={pagination.count}
              currentPageCount={circles.length}
              disabled={isPlaceholderData}
              onPageChange={setPage}
              onPerPageChange={(size) => {
                setPerPage(size);
                setPage(1);
              }}
            />
          )}
          <Blank />
        </Table>
      )}
    </section>
  );
}
