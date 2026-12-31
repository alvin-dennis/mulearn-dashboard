/**
 * Error Log Page Component
 *
 * 📍 src/features/error-log/components/error-log-page.tsx
 *
 * Admin-only page for viewing, downloading, and managing system error logs.
 *
 * Features:
 *  - Toolbar: 3 log type groups (Error, Root, Request),
 *    each with Download + Clear buttons
 *  - Table: displays all log entries with search + pagination
 *  - Row-level Dismiss / Delete action (via Table's built-in modal)
 *
 * Architecture rules enforced:
 *  - No react-select, no react-hot-toast, no any types
 *  - Log type buttons rendered by mapping over LOG_TYPES (DRY)
 *  - Toasts only in mutation onSuccess/onError (in hook files)
 */

"use client";

import { Download, FileText, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import Table from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageHeader } from "@/components/ui/page-header";
import {
  useClearLog,
  useDismissLogEntry,
  useDownloadLogFile,
  useErrorLog,
} from "../hooks";
import type { ErrorLogEntry, LogType } from "../schemas";

// ============================================
// Constants
// ============================================

const LOG_TYPES: { type: LogType; label: string }[] = [
  { type: "error", label: "Error" },
  { type: "root", label: "Root" },
  { type: "request", label: "Request" },
];

const COLUMN_ORDER = [
  { column: "type", Label: "Type", isSortable: false, width: "w-32" },
  {
    column: "message",
    Label: "Message",
    isSortable: false,
    width: "w-[500px]",
  },
  { column: "method", Label: "Method", isSortable: false, width: "w-24" },
  { column: "path", Label: "Path", isSortable: false, width: "w-80" },
  { column: "timestamp", Label: "Timestamp", isSortable: false, width: "w-48" },
  { column: "muid", Label: "muid", isSortable: false, width: "w-64" },
];

// ============================================
// Main Component
// ============================================

export function ErrorLogPage() {
  const { data: rows = [], isLoading, error, refetch } = useErrorLog();
  const { mutate: downloadLog, isPending: isDownloading } =
    useDownloadLogFile();
  const { mutate: clearLog, isPending: isClearing } = useClearLog();
  const { mutate: dismissEntry } = useDismissLogEntry();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const [clearTarget, setClearTarget] = useState<
    (typeof LOG_TYPES)[number] | null
  >(null);

  // Client-side search — no server-side pagination (API returns all)
  const filtered = useMemo(
    () =>
      rows.filter(
        (r: ErrorLogEntry) =>
          r.type.toLowerCase().includes(search.toLowerCase()) ||
          r.message.toLowerCase().includes(search.toLowerCase()) ||
          r.method.toLowerCase().includes(search.toLowerCase()) ||
          r.path.toLowerCase().includes(search.toLowerCase()) ||
          r.muid.toLowerCase().includes(search.toLowerCase()),
      ),
    [rows, search],
  );

  const totalPages = Math.ceil(filtered.length / perPage);
  const pageSlice = filtered
    .slice((page - 1) * perPage, page * perPage)
    // Names the row in the delete dialog and in button labels.
    .map((row) => ({ ...row, title: row.message.slice(0, 120) }));

  const handleDelete = (id: string | undefined) => {
    if (id) dismissEntry(id);
  };

  return (
    <div className="space-y-6">
      {/* ── Page header ─────────────────────────────────────── */}
      <PageHeader
        title="System error log"
        description="Read, download and clear the server's error logs."
      />

      {/* ── Log type action toolbar ──────────────────────────── */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
        {LOG_TYPES.map(({ type, label }) => (
          <div
            key={type}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-2 w-full sm:w-auto"
          >
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="min-w-[52px] text-sm font-semibold text-foreground">
                {label}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 w-full xs:w-auto justify-end sm:justify-start">
              {/* Download button */}
              <Button
                id={`error-log-download-${type}`}
                variant="default"
                size="sm"
                className="flex-1 xs:flex-none"
                disabled={isDownloading}
                onClick={() => downloadLog(type)}
                aria-label={`Download ${label} log`}
              >
                <Download className="h-3.5 w-3.5 mr-1" />
                Download
              </Button>
              {/* Clear button */}
              <Button
                id={`error-log-clear-${type}`}
                variant="destructive"
                size="sm"
                className="flex-1 xs:flex-none"
                disabled={isClearing}
                onClick={() => setClearTarget({ type, label })}
                aria-label={`Clear ${label} log`}
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                Clear
              </Button>
            </div>
          </div>
        ))}
      </div>

      <TableTop
        onSearchText={(text) => {
          setSearch(text);
          setPage(1);
        }}
        searchPlaceholder="Search by message, path or muid"
      />

      {/* ── Log entries table ────────────────────────────────── */}
      <Table
        rows={pageSlice}
        isLoading={isLoading}
        error={error}
        onRetry={() => refetch()}
        emptyMessage={
          search ? "No log entries match your search." : "No errors logged."
        }
        page={page}
        perPage={perPage}
        columnOrder={COLUMN_ORDER}
        id={["id"]}
        onDeleteClick={handleDelete}
        modalDeleteHeading="Delete this log entry?"
        modalDeleteContent="It will be removed from the log for good. This can't be undone."
        modalTypeContent="error"
      >
        <THead columnOrder={COLUMN_ORDER} onIconClick={() => {}} action />
        <div>
          {!isLoading && (
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
              onPerPageChange={(n) => {
                setPerPage(n);
                setPage(1);
              }}
              perPageOptions={[10, 25, 50, 100]}
              perPage={perPage}
              totalCount={filtered.length}
            />
          )}
        </div>
        <Blank />
      </Table>

      <ConfirmDialog
        open={Boolean(clearTarget)}
        onOpenChange={(open) => !open && setClearTarget(null)}
        variant="destructive"
        title={`Clear the ${clearTarget?.label ?? ""} log?`}
        description="Every entry in this log file will be deleted for good. Download it first if you may need it."
        confirmLabel="Clear log"
        isPending={isClearing}
        onConfirm={() => {
          if (!clearTarget) return;
          clearLog(clearTarget.type, {
            onSuccess: () => setClearTarget(null),
          });
        }}
      />
    </div>
  );
}
