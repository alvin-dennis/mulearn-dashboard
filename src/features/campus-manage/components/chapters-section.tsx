"use client";

import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import { RowActionButton } from "@/components/dashboard/table/row-action-button";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IGIcon } from "@/features/interest-groups";
import { useIgChapters } from "../hooks";
import { PAGE_SIZE } from "../lib/labels";
import type { IgChapter } from "../types";
import { IgChapterEditDialog } from "./ig-chapter-edit-dialog";
import { IgChapterFormDialog } from "./ig-chapter-form-dialog";

const COLUMNS = [
  { column: "name", Label: "IG Chapter", isSortable: false },
  { column: "lead", Label: "Lead / Co-lead", isSortable: false },
];

export function ChaptersSection() {
  const { data, isLoading, error, refetch } = useIgChapters();
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<IgChapter | null>(null);

  const chapters = data ?? [];
  const totalPages = Math.max(1, Math.ceil(chapters.length / PAGE_SIZE));
  // Deleting the last chapter on a page would otherwise leave it empty.
  const currentPage = Math.min(page, totalPages);
  const rows = chapters.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <section className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">IG Chapters</h2>
          <p className="text-sm text-muted-foreground">
            {data
              ? `${chapters.length} ${chapters.length === 1 ? "chapter" : "chapters"}`
              : "Interest groups on your campus"}
          </p>
        </div>
        <IgChapterFormDialog
          trigger={
            <Button>
              <Plus /> New Chapter
            </Button>
          }
        />
      </div>

      <Table
        rows={rows as unknown as Data[]}
        isLoading={isLoading}
        error={error}
        onRetry={() => refetch()}
        emptyMessage="No IG chapters on this campus yet."
        page={currentPage}
        perPage={PAGE_SIZE}
        columnOrder={COLUMNS}
        id={["id"]}
        customActionRender={(row) => {
          const chapter = row as unknown as IgChapter;
          return (
            <RowActionButton
              icon={Pencil}
              label={`Edit ${chapter.name}`}
              onClick={() => setEditing(chapter)}
            />
          );
        }}
        customCellRender={(column, row) => {
          const chapter = row as unknown as IgChapter;
          return column === "name" ? (
            <div className="flex items-center gap-3 text-left">
              <IGIcon
                key={chapter.id}
                src={chapter.igIconImage ?? chapter.icon ?? chapter.iconLink}
                size={36}
                className="shrink-0 rounded-xl border-0 bg-brand-blue/10 text-brand-blue"
              />
              <div className="min-w-0">
                <p className="font-semibold text-foreground wrap-anywhere">
                  {chapter.name}
                  {chapter.isActive === false && (
                    <Badge variant="secondary" className="ml-2">
                      Inactive
                    </Badge>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">
                  {chapter.membersCount.toLocaleString()}{" "}
                  {chapter.membersCount === 1 ? "student" : "students"}
                </p>
                {chapter.description && (
                  <p
                    className="line-clamp-2 text-xs text-muted-foreground"
                    title={chapter.description}
                  >
                    {chapter.description}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <span className="block wrap-anywhere">
              {chapter.lead}
              {chapter.coLead && (
                <span className="block text-xs text-muted-foreground">
                  {chapter.coLead}
                </span>
              )}
            </span>
          );
        }}
      >
        <THead columnOrder={COLUMNS} onIconClick={() => {}} action={true} />
        <div>
          {chapters.length > PAGE_SIZE && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
              perPage={PAGE_SIZE}
              totalCount={chapters.length}
            />
          )}
        </div>
        <Blank />
      </Table>

      {editing && (
        <IgChapterEditDialog
          chapter={editing}
          open
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
        />
      )}
    </section>
  );
}
