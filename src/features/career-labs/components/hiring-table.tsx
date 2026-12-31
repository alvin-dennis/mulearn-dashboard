"use client";

import { Briefcase, Eye, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import Modal from "@/components/dashboard/table/Modal";
import Pagination from "@/components/dashboard/table/pagination";
import Table, { type Data } from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDeleteHiring, useHiringCsvDownload, useHiringList } from "../hooks";
import type { Hiring, HiringStatusFilter } from "../schemas";
import { HiringCsvImportDialog } from "./hiring-csv-import-dialog";
import { HiringFormDialog } from "./hiring-form-dialog";
import { HiringViewDialog } from "./hiring-view-dialog";

const STATUS_TABS: { value: HiringStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "ongoing", label: "Ongoing" },
  { value: "previous", label: "Previous" },
];

const columnOrder = [
  { column: "title", Label: "Title", isSortable: true, width: "min-w-[200px]" },
  {
    column: "organization",
    Label: "Organization",
    isSortable: true,
    width: "min-w-[150px]",
  },
  { column: "role", Label: "Role", isSortable: false, width: "min-w-[130px]" },
  {
    column: "location",
    Label: "Location",
    isSortable: false,
    width: "min-w-[120px]",
  },
  {
    column: "vacancies",
    Label: "Vacancies",
    isSortable: true,
    width: "min-w-[100px]",
  },
  {
    column: "lastdate",
    Label: "Last Date",
    isSortable: true,
    width: "min-w-[120px]",
  },
  {
    column: "created_by",
    Label: "Created By",
    isSortable: false,
    width: "min-w-[120px] hidden xl:table-cell",
  },
  {
    column: "created_at",
    Label: "Created At",
    isSortable: true,
    width: "min-w-[140px] hidden xl:table-cell",
  },
  {
    column: "updated_by",
    Label: "Updated By",
    isSortable: false,
    width: "min-w-[120px] hidden xl:table-cell",
  },
  {
    column: "updated_at",
    Label: "Updated At",
    isSortable: true,
    width: "min-w-[140px] hidden xl:table-cell",
  },
];

export function HiringTable() {
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(20);
  const [sort, setSort] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<HiringStatusFilter>("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editHiring, setEditHiring] = useState<Hiring | null>(null);
  const [viewHiring, setViewHiring] = useState<Hiring | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const { data, isLoading, error, refetch } = useHiringList({
    pageIndex: currentPage,
    perPage,
    search,
    sortBy: sort,
    status,
  });
  const deleteMutation = useDeleteHiring();
  const { downloadCsv, isDownloading } = useHiringCsvDownload();

  const rows = (data?.data ?? []) as Hiring[];
  const totalPages = data?.pagination.total_items
    ? Math.ceil(data.pagination.total_items / perPage)
    : 0;
  const totalCount = data?.pagination.total_items;

  useEffect(() => {
    setEditHiring((current) =>
      current ? (rows.find((r) => r.id === current.id) ?? null) : current,
    );
  }, [rows]);

  const handleSearch = (value: string) => {
    setCurrentPage(1);
    setSearch(value);
  };
  const handlePerPageNumber = (value: number) => {
    setCurrentPage(1);
    setPerPage(value);
  };
  const handleSortChange = (column: string) => {
    setCurrentPage(1);
    setSort((prev) => (prev === column ? `-${column}` : column));
  };
  const handleStatusChange = (value: HiringStatusFilter) => {
    setCurrentPage(1);
    setStatus(value);
  };

  const handleConfirmDelete = async (id: string) => {
    await deleteMutation.mutateAsync(id);
    setDeleteId(null);
  };

  const handleEditRow = (hiring: Hiring) => {
    setEditHiring(hiring);
    setFormOpen(true);
  };

  const handleCreateOpen = () => {
    setEditHiring(null);
    setFormOpen(true);
  };

  return (
    <>
      <Card className="overflow-visible border-0 bg-transparent shadow-none rounded-none">
        <CardHeader className="px-0 py-0 sm:px-0 sm:py-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/6 px-3 py-1 text-xs font-semibold text-primary">
                <Briefcase className="size-3.5" />
                Career Labs
              </div>
              <CardTitle
                asChild
                className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
              >
                <h1>Hiring postings</h1>
              </CardTitle>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 bg-transparent p-0 pt-6">
          <div className="flex gap-1 border-b pb-0">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                aria-pressed={status === tab.value}
                onClick={() => handleStatusChange(tab.value)}
                className={`inline-flex items-center gap-1.5 shrink-0 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  status === tab.value
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <TableTop
            onSearchText={handleSearch}
            searchPlaceholder="Search hiring postings"
            onCsvDownload={downloadCsv}
            isCsvDownloading={isDownloading}
            action={
              <>
                <Button variant="outline" onClick={() => setImportOpen(true)}>
                  <Upload className="size-4" />
                  Bulk import
                </Button>
                <Button onClick={handleCreateOpen}>
                  <Plus className="size-4" />
                  Create posting
                </Button>
              </>
            }
          />

          <div className="w-full sm:overflow-x-auto">
            <div className="sm:min-w-[700px]">
              <Table
                rows={rows}
                isLoading={isLoading}
                error={error}
                onRetry={() => refetch()}
                emptyMessage={
                  search || status !== "all"
                    ? "No hiring postings match your filters."
                    : "No hiring postings yet."
                }
                page={currentPage}
                perPage={perPage}
                columnOrder={columnOrder}
                id={["id"]}
                customActionRender={(row: Data) => {
                  const hiring = rows.find((r) => r.id === row.id);
                  if (!hiring) return null;
                  return (
                    <>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:bg-muted hover:text-foreground"
                        onClick={() => setViewHiring(hiring)}
                        aria-label={`View ${hiring.title}`}
                      >
                        <Eye className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:bg-muted hover:text-foreground"
                        onClick={() => handleEditRow(hiring)}
                        aria-label={`Edit ${hiring.title}`}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:bg-muted hover:text-foreground"
                        onClick={() => setDeleteId(hiring.id)}
                        aria-label={`Delete ${hiring.title}`}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </>
                  );
                }}
              >
                <THead
                  columnOrder={columnOrder}
                  onIconClick={handleSortChange}
                  action
                  sort={sort}
                />
                <div>
                  {!isLoading && (
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={setCurrentPage}
                      onPerPageChange={handlePerPageNumber}
                      perPageOptions={[5, 10, 20, 50, 100]}
                      perPage={perPage}
                      totalCount={totalCount}
                    />
                  )}
                </div>
                <div />
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      <HiringFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        hiring={editHiring}
      />

      <HiringViewDialog
        hiring={viewHiring}
        onClose={() => setViewHiring(null)}
      />

      <HiringCsvImportDialog open={importOpen} onOpenChange={setImportOpen} />

      <Modal
        isOpen={Boolean(deleteId)}
        setIsOpen={(open) => {
          if (!open) setDeleteId(null);
        }}
        id={deleteId ?? ""}
        itemName={rows.find((row) => row.id === deleteId)?.title}
        heading="Delete this hiring posting?"
        content="It will be removed from the homepage for good. This can't be undone."
        type="error"
        click={async (id) => handleConfirmDelete(String(id))}
      />
    </>
  );
}
