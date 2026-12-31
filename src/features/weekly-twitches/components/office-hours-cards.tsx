"use client";

import { useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { useOfficeHoursList } from "../hooks";
import type { OfficeHoursItem } from "../schemas";
import { ContentEmptyState } from "./content-empty-state";
import { ContentToolbar } from "./content-toolbar";
import { MediaCard, MediaCardSkeleton } from "./media-card";
import { OfficeHoursDetailDialog } from "./office-hours-detail-dialog";

const SKELETONS = Array.from({ length: 8 }, (_, i) => `skeleton-${i}`);
const PER_PAGE = 12;
const GRID_CLASS =
  "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4";

export function OfficeHoursCards() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [openItem, setOpenItem] = useState<OfficeHoursItem | null>(null);

  const { data, isLoading, isFetching, error, refetch } = useOfficeHoursList({
    pageIndex: page,
    perPage: PER_PAGE,
    search,
    status: status || "ongoing,upcoming",
    sortBy: sortBy || undefined,
  });

  const items = data?.data ?? [];
  const hasFilters = Boolean(search.trim()) || Boolean(status);
  // Nothing to search or filter while the whole programme is empty.
  const showToolbar = hasFilters || isFetching || items.length > 0;

  const changeAndReset = (setter: (value: string) => void) => {
    return (value: string) => {
      setPage(1);
      setter(value);
    };
  };

  const handleClearFilters = () => {
    setPage(1);
    setSearch("");
    setStatus("");
  };

  return (
    <div className="space-y-4">
      {showToolbar && (
        <ContentToolbar
          searchPlaceholder="Search sessions"
          search={search}
          status={status}
          sortBy={sortBy}
          onSearch={changeAndReset(setSearch)}
          onStatusChange={changeAndReset(setStatus)}
          onSortChange={changeAndReset(setSortBy)}
        />
      )}

      {isLoading ? (
        <div className={GRID_CLASS}>
          {SKELETONS.map((key) => (
            <MediaCardSkeleton key={key} />
          ))}
        </div>
      ) : error ? (
        <QueryErrorState
          title="Couldn't load Office Hours"
          error={error}
          onRetry={() => refetch()}
        />
      ) : items.length === 0 ? (
        <ContentEmptyState
          programme="Office Hours"
          noun="sessions"
          hasFilters={hasFilters}
          onClearFilters={handleClearFilters}
        />
      ) : (
        <>
          <div className={GRID_CLASS}>
            {items.map((item) => (
              <MediaCard
                key={item.id}
                id={item.id}
                title={item.title}
                subtitle={item.performer ?? undefined}
                date={item.date}
                time={item.time}
                status={item.status}
                imageSrc={item.poster_thumbnail}
                tags={item.interest_groups}
                onClick={() => setOpenItem(item)}
              />
            ))}
          </div>
          <Pagination
            currentPage={page}
            totalPages={data?.pagination.totalPages ?? 0}
            perPage={PER_PAGE}
            totalCount={data?.pagination.count}
            currentPageCount={items.length}
            onPageChange={setPage}
          />
        </>
      )}

      <OfficeHoursDetailDialog
        item={openItem}
        onClose={() => setOpenItem(null)}
      />
    </div>
  );
}
