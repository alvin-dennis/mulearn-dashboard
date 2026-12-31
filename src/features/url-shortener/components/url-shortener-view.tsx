"use client";

import { ChartColumn, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import { RowActionButton } from "@/components/dashboard/table/row-action-button";
import Table, { type Data } from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FilterSelect } from "@/components/ui/filter-select";
import { PageHeader } from "@/components/ui/page-header";
import { StateDisplay } from "@/components/ui/state-display";
import { useListState } from "@/features/shared";
import { formatShortDate } from "@/lib/datetime";
import { useDeleteShortUrl, useShortUrlsList } from "../hooks/use-short-urls";
import {
  copyShortLink,
  SHORT_LINK_HOST,
  trimProtocol,
} from "../lib/short-link";
import type { ShortUrlItem } from "../schemas/shortener.schema";
import { UrlShortenerFormModal } from "./url-shortener-form-modal";

// The API can only sort by title and creation date.
const COLUMNS = [
  { column: "title", Label: "Link", isSortable: true },
  { column: "long_url", Label: "Goes to", isSortable: false },
  { column: "created_at", Label: "Created", isSortable: true },
  { column: "updated_at", Label: "Updated", isSortable: false },
];

const SORTS = [
  { label: "Oldest first", value: "created_at" },
  { label: "Title", value: "title" },
];
const NEWEST_FIRST = "-created_at";

/** The API answers with an error when there isn't a single link yet. */
const isNoLinksError = (error: unknown) =>
  error instanceof Error && /no url related data/i.test(error.message);

function WhoAndWhen({
  name,
  date,
}: {
  name?: string | null;
  date?: string | null;
}) {
  return (
    <span className="block">
      <span className="block font-semibold text-foreground wrap-anywhere">
        {name || "-"}
      </span>
      <span className="block text-xs text-muted-foreground">
        {formatShortDate(date)}
      </span>
    </span>
  );
}

export default function UrlShortenerView() {
  const router = useRouter();
  const list = useListState(NEWEST_FIRST);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<ShortUrlItem | null>(null);
  const [deleting, setDeleting] = useState<ShortUrlItem | null>(null);
  const deleteShortUrl = useDeleteShortUrl();

  const { data, isLoading, error, refetch } = useShortUrlsList({
    pageIndex: list.page,
    perPage: list.perPage,
    search: list.search,
    sortBy: list.sort,
  });

  const links = data?.data ?? [];
  const isEmpty =
    isNoLinksError(error) ||
    (Boolean(data) && links.length === 0 && !list.search && list.page === 1);

  const openForm = (link: ShortUrlItem | null) => {
    setEditing(link);
    setIsFormOpen(true);
  };

  const createButton = (
    <Button className="self-start" onClick={() => openForm(null)}>
      <Plus className="size-4" aria-hidden="true" />
      Create New URL
    </Button>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title={
          <>
            Short <span className="text-brand-blue">Links</span>
          </>
        }
        description="Short, readable links for posters and posts"
        action={isEmpty ? undefined : createButton}
      />

      {isEmpty ? (
        <StateDisplay
          variant="no-results"
          title="No short links yet"
          description="Make a link people can type from a poster."
          action={createButton}
        />
      ) : (
        <div>
          <TableTop
            onSearchText={list.setSearch}
            searchPlaceholder="Search title, short or long URL"
            filters={
              <FilterSelect
                label="Sort by"
                value={
                  list.sort === NEWEST_FIRST ? "" : list.sort.replace(/^-/, "")
                }
                onChange={list.setSort}
                options={SORTS}
                allLabel="Newest first"
              />
            }
          />
          <Table
            rows={links as Data[]}
            isLoading={isLoading}
            error={error}
            onRetry={() => refetch()}
            emptyMessage="No short links match your search."
            page={list.page}
            perPage={list.perPage}
            columnOrder={COLUMNS}
            id={["id"]}
            slNoCellClassName="hidden"
            customCellRender={(column, row) => {
              const link = row as unknown as ShortUrlItem;
              switch (column) {
                case "title":
                  return (
                    <span className="block">
                      <Link
                        href={`/dashboard/url-shortener/${link.id}/analytics`}
                        prefetch={false}
                        title={link.title ?? undefined}
                        className="line-clamp-2 font-semibold text-foreground wrap-anywhere hover:text-brand-blue"
                      >
                        {link.title || "Untitled"}
                      </Link>
                      <span className="block text-xs text-muted-foreground wrap-anywhere">
                        {SHORT_LINK_HOST}
                        {link.short_url}
                      </span>
                    </span>
                  );
                case "long_url":
                  return link.long_url ? (
                    <a
                      href={link.long_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={link.long_url}
                      className="line-clamp-2 max-w-72 wrap-anywhere hover:text-brand-blue hover:underline"
                    >
                      {trimProtocol(link.long_url)}
                    </a>
                  ) : null;
                case "created_at":
                  return (
                    <WhoAndWhen name={link.created_by} date={link.created_at} />
                  );
                case "updated_at":
                  return (
                    <WhoAndWhen name={link.updated_by} date={link.updated_at} />
                  );
                default:
                  return null;
              }
            }}
            customActionRender={(row) => {
              const link = row as unknown as ShortUrlItem;
              const name = link.title || "link";
              return (
                <>
                  <RowActionButton
                    icon={Copy}
                    label={`Copy ${name}`}
                    onClick={() => copyShortLink(link.short_url ?? "")}
                  />
                  <RowActionButton
                    icon={ChartColumn}
                    label={`Analytics for ${name}`}
                    onClick={() =>
                      router.push(
                        `/dashboard/url-shortener/${link.id}/analytics`,
                      )
                    }
                  />
                  <RowActionButton
                    icon={Pencil}
                    label={`Edit ${name}`}
                    onClick={() => openForm(link)}
                  />
                  <RowActionButton
                    icon={Trash2}
                    tone="destructive"
                    label={`Delete ${name}`}
                    onClick={() => setDeleting(link)}
                  />
                </>
              );
            }}
          >
            <THead
              columnOrder={COLUMNS}
              onIconClick={list.toggleSort}
              action
              slNoClassName="hidden"
              sort={list.sort}
            />
            <Pagination
              currentPage={list.page}
              totalPages={data?.pagination.totalPages ?? 0}
              onPageChange={list.setPage}
              onPerPageChange={list.setPerPage}
              perPage={list.perPage}
              totalCount={data?.pagination.total ?? data?.pagination.count}
            />
            <Blank />
          </Table>
        </div>
      )}

      <UrlShortenerFormModal
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) setEditing(null);
        }}
        item={editing}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        variant="destructive"
        title={`Delete ${SHORT_LINK_HOST}${deleting?.short_url ?? ""}?`}
        description="Printed QR codes and posts will stop working."
        isPending={deleteShortUrl.isPending}
        onConfirm={() => {
          if (!deleting) return;
          // The hook shows the error itself.
          deleteShortUrl.mutate(deleting.id, {
            onSuccess: () => {
              toast.success("Short link deleted");
              setDeleting(null);
            },
          });
        }}
      />
    </div>
  );
}
