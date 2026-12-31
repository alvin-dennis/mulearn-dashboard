"use client";

import { useState } from "react";
import { useIsList, useSmtList } from "../hooks";
import { zoneLabel } from "../lib/zones";
import type { CampusContentItem, CampusContentType } from "../schemas";
import { CampusContentDetailDialog } from "./campus-content-detail-dialog";
import { ContentEmptyState } from "./content-empty-state";
import { ContentTable } from "./content-table";
import { ContentToolbar } from "./content-toolbar";

const PER_PAGE = 12;

const LABELS: Record<CampusContentType, string> = {
  smt: "Salt Mango Tree",
  isr: "Inspiration Station Radio",
};

interface Props {
  contentType: CampusContentType;
}

export function CampusContentCards({ contentType }: Props) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [zone, setZone] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [openItem, setOpenItem] = useState<CampusContentItem | null>(null);

  const params = {
    pageIndex: page,
    perPage: PER_PAGE,
    search,
    status: status || "ongoing,upcoming",
    zone: zone || undefined,
    sortBy: sortBy || undefined,
  };

  const smtQuery = useSmtList(params, contentType === "smt");
  const isQuery = useIsList(params, contentType === "isr");
  const { data, isLoading, isFetching, error, refetch } =
    contentType === "smt" ? smtQuery : isQuery;

  const items = data?.data ?? [];
  const hasFilters = Boolean(search.trim()) || Boolean(status) || Boolean(zone);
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
    setZone("");
  };

  return (
    <div className="space-y-4">
      {showToolbar && (
        <ContentToolbar
          searchPlaceholder="Search episodes"
          search={search}
          status={status}
          sortBy={sortBy}
          zone={zone}
          onSearch={changeAndReset(setSearch)}
          onStatusChange={changeAndReset(setStatus)}
          onSortChange={changeAndReset(setSortBy)}
          onZoneChange={changeAndReset(setZone)}
        />
      )}

      {!isLoading && !error && items.length === 0 ? (
        <ContentEmptyState
          programme={LABELS[contentType]}
          noun="episodes"
          hasFilters={hasFilters}
          onClearFilters={handleClearFilters}
        />
      ) : (
        <ContentTable
          items={items}
          titleLabel="Topic"
          getTitle={(item) => item.topic}
          getCardSubtitle={(item) =>
            [item.campus, zoneLabel(item.zone)].filter(Boolean).join(" · ")
          }
          columns={[
            {
              column: "campus",
              Label: "Campus",
              render: (item) => <span>{item.campus}</span>,
            },
            {
              column: "zone",
              Label: "Zone",
              render: (item) => <span>{zoneLabel(item.zone) ?? "—"}</span>,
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

      <CampusContentDetailDialog
        item={openItem}
        contentType={contentType}
        onClose={() => setOpenItem(null)}
      />
    </div>
  );
}
