"use client";
import { Plus, Ticket, Upload } from "lucide-react";
import { DataTableErrorBoundary } from "@/components/dashboard/DataTableErrorBoundary";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import Table, { type Data } from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useKarmaVoucherLogic } from "../hooks";
import { AddVoucherDialog } from "./add-voucher-dialog";
import { EditVoucherDialog } from "./edit-voucher-dialog";

const COLUMN_ORDER = [
  { column: "user", Label: "User", isSortable: true },
  { column: "code", Label: "Voucher Code", isSortable: true },
  { column: "karma", Label: "Karma", isSortable: true },
  { column: "claimed", Label: "Claimed", isSortable: true },
  { column: "task", Label: "Task", isSortable: true },
  { column: "created_by", Label: "Created By", isSortable: true },
  { column: "created_at", Label: "Created On", isSortable: true },
];

export default function KarmaVoucherPage() {
  return (
    <DataTableErrorBoundary>
      <KarmaVoucherContent />
    </DataTableErrorBoundary>
  );
}

function KarmaVoucherContent() {
  const {
    rows,
    isLoading,
    error,
    refetch,
    currentPage,
    perPage,
    totalPages,
    totalCount,
    openImport,
    openAdd,
    editingVoucher,
    isUploading,
    isImportSuccess,
    importData,
    isExporting,
    isDownloadingTemplate,
    isCreating,
    isUpdating,
    sort,
    search,
    handlePageChange,
    handleSearch,
    handlePerPageChange,
    handleSortChange,
    handleDeleteRow,
    handleImportSubmit,
    handleDownloadTemplate,
    toggleImportModal,
    toggleAddModal,
    handleAddSubmit,
    handleEditRow,
    closeEditModal,
    handleEditSubmit,
    downloadCsv,
  } = useKarmaVoucherLogic();

  return (
    <>
      <Card className="overflow-visible border-0 bg-transparent shadow-none rounded-none">
        <CardHeader className="px-0 py-0 sm:px-0 sm:py-0">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/6 px-3 py-1 text-xs font-semibold text-primary">
                <Ticket className="size-3.5" />
                System Management
              </div>
              <CardTitle
                asChild
                className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
              >
                <h1>Karma vouchers</h1>
              </CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 bg-transparent p-0 mt-6">
          <TableTop
            onSearchText={handleSearch}
            searchPlaceholder="Search by voucher code or user"
            onCsvDownload={downloadCsv}
            isCsvDownloading={isExporting}
            action={
              <>
                <Button
                  variant="outline"
                  onClick={() => toggleImportModal(true)}
                >
                  <Upload className="size-4" />
                  Bulk import
                </Button>
                <Button onClick={() => toggleAddModal(true)}>
                  <Plus className="size-4" />
                  Add voucher
                </Button>
              </>
            }
          />
          <Table
            rows={rows as unknown as Data[]}
            isLoading={isLoading}
            error={error}
            onRetry={() => refetch()}
            emptyMessage={
              search
                ? "No vouchers match your search."
                : "No karma vouchers yet."
            }
            page={currentPage}
            perPage={perPage}
            columnOrder={COLUMN_ORDER}
            id={["id"]}
            onEditClick={handleEditRow}
            onDeleteClick={handleDeleteRow}
            modalDeleteHeading="Delete this voucher?"
            modalTypeContent="error"
            modalDeleteContent="Its code will stop working. This can't be undone."
          >
            <THead
              columnOrder={COLUMN_ORDER}
              onIconClick={handleSortChange}
              action
              sort={sort}
            />
            <div>
              {!isLoading && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                  onPerPageChange={handlePerPageChange}
                  perPageOptions={[5, 10, 20, 50, 100]}
                  perPage={perPage}
                  totalCount={totalCount}
                />
              )}
            </div>
            <Blank />
          </Table>
        </CardContent>
      </Card>

      <Dialog open={openImport} onOpenChange={toggleImportModal}>
        <DialogContent className="rounded-3xl border border-border bg-card">
          <DialogHeader>
            <DialogTitle>Bulk Import Vouchers</DialogTitle>
            <DialogDescription>
              Upload an XLSX file to bulk import karma vouchers.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleImportSubmit} className="space-y-4">
            <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg border-border">
              <p className="mb-4 text-sm text-muted-foreground">
                Upload XLSX file
              </p>
              <input
                type="file"
                name="file"
                accept=".xlsx"
                className="w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-muted file:text-foreground hover:file:bg-muted/80 transition-colors"
                required
              />
            </div>

            {isImportSuccess && importData && (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-success/10 border border-success/20">
                  <p className="text-sm font-medium text-success">
                    Import Summary: {importData.Success.length} Success,{" "}
                    {importData.Failed.length} Failed
                  </p>
                </div>

                {importData.Failed.length > 0 && (
                  <div className="max-h-40 overflow-y-auto space-y-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                    <p className="text-xs font-semibold text-destructive uppercase tracking-wider">
                      Errors:
                    </p>
                    {importData.Failed.map((err) => (
                      <div
                        key={`${err.muid ?? "row"}-${err.hashtag ?? ""}-${err.error}`}
                        className="text-xs text-destructive/80 flex gap-2"
                      >
                        <span className="text-muted-foreground">
                          [{err.muid ?? "—"}]
                        </span>
                        <span>{err.error}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-between items-center space-x-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleDownloadTemplate}
                disabled={isDownloadingTemplate}
                className="text-xs"
              >
                Download Template
              </Button>
              <div className="flex space-x-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => toggleImportModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isUploading}>
                  {isUploading ? "Importing..." : "Upload File"}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AddVoucherDialog
        open={openAdd}
        onOpenChange={toggleAddModal}
        onSubmit={handleAddSubmit}
        isSubmitting={isCreating}
      />

      <EditVoucherDialog
        voucher={editingVoucher}
        onOpenChange={closeEditModal}
        onSubmit={handleEditSubmit}
        isSubmitting={isUpdating}
      />
    </>
  );
}
