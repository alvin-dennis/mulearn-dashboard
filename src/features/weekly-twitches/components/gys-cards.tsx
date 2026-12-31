"use client";

import { useState } from "react";
import { useGysList } from "../hooks";
import type { GysItem } from "../schemas";
import { ContentEmptyState } from "./content-empty-state";
import { ContentTable } from "./content-table";
import { ContentToolbar } from "./content-toolbar";
import { GysDetailDialog } from "./gys-detail-dialog";

const PER_PAGE = 12;

export function GysCards() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [openItem, setOpenItem] = useState<GysItem | null>(null);

  const { data, isLoading, isFetching, error, refetch } = useGysList({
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

      {!isLoading && !error && items.length === 0 ? (
        <ContentEmptyState
          programme="Grab Your Superpowers"
          noun="sessions"
          hasFilters={hasFilters}
          onClearFilters={handleClearFilters}
        />
      ) : (
        <ContentTable
          items={items}
          titleLabel="Title"
          getTitle={(item) => item.title}
          getCardSubtitle={(item) =>
            [item.performer, item.designation, item.campus]
              .filter(Boolean)
              .join(" · ")
          }
          columns={[
            {
              column: "performer",
              Label: "Performer",
              render: (item) => (
                <div>
                  <p className="font-semibold text-foreground">
                    {item.performer || "—"}
                  </p>
                  {item.designation && (
                    <p className="text-xs text-muted-foreground">
                      {item.designation}
                    </p>
                  )}
                </div>
              ),
            },
            {
              column: "campus",
              Label: "Campus",
              render: (item) => <span>{item.campus}</span>,
            },
          ]}
          isLoading={isLoading}
          error={error}
          onRetry={() => refetch()}
          page={page}
          perPage={PER_PAGE}
          totalPages={data?.pagination.totalPages ?? 0}
          totalCount={data?.pagination.count}
          onPageChange={setPage}
          onOpen={setOpenItem}
        />
      )}

      <GysDetailDialog item={openItem} onClose={() => setOpenItem(null)} />
    </div>
  );
}
