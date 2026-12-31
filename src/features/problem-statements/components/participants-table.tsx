"use client";

import { ExternalLink, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import { RowActionButton } from "@/components/dashboard/table/row-action-button";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import Table from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FilterSelect } from "@/components/ui/filter-select";
import { StateDisplay } from "@/components/ui/state-display";
import { PersonCell } from "@/features/shared";
import {
  useAdminDeleteUserInteraction,
  useAdminInteractions,
  useCompanyInteractions,
} from "../hooks";
import { formatDate } from "../lib/format";
import type {
  InteractionStatus,
  InteractionsQueryParams,
  InteractionUser,
} from "../types/problem-statement.types";
import { ProblemStatementParticipationBadge } from "./problem-statement-status-badge";

const COLUMNS = [
  { column: "full_name", Label: "Learner", isSortable: false },
  { column: "status", Label: "Status", isSortable: false },
  { column: "submission_url", Label: "Solution", isSortable: false },
  { column: "created_at", Label: "Date", isSortable: false },
];

interface ParticipantsTableProps {
  statementId: string;
  /** Admins use their own API, and can remove people. */
  isAdmin: boolean;
  isPublished: boolean;
}

/** The learners on a problem statement and the solutions they sent. */
export function ParticipantsTable({
  statementId,
  isAdmin,
  isPublished,
}: ParticipantsTableProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<InteractionStatus | "">("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [removing, setRemoving] = useState<InteractionUser | null>(null);

  const params: InteractionsQueryParams = {
    pageIndex: page,
    perPage,
    search: search || undefined,
    status: status || undefined,
  };
  const companyQuery = useCompanyInteractions(statementId, params, {
    enabled: !isAdmin,
  });
  const adminQuery = useAdminInteractions(statementId, params, {
    enabled: isAdmin,
  });
  const { data, isLoading, error, refetch } = isAdmin
    ? adminQuery
    : companyQuery;
  const removeUser = useAdminDeleteUserInteraction();

  const people = data?.data ?? [];
  const totalPages = Math.max(data?.pagination.totalPages ?? 1, 1);
  const isFiltered = Boolean(search || status);
  const isEmpty = !isLoading && !error && people.length === 0;

  // Don't strand people on an empty page after removals shrink the list.
  useEffect(() => {
    if (isEmpty && page > totalPages) setPage(totalPages);
  }, [isEmpty, page, totalPages]);

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  const handleRemove = async () => {
    if (!removing) return;
    try {
      await removeUser.mutateAsync({ statementId, userId: removing.user_id });
      setRemoving(null);
      if (people.length <= 1 && page > 1) setPage(page - 1);
    } catch {
      // error toast is owned by the mutation hook
    }
  };

  const find = (id: unknown) => people.find((person) => person.user_id === id);

  return (
    <div className="space-y-4">
      {(isFiltered || !isEmpty) && (
        <div className="flex flex-wrap items-center gap-2">
          <SearchBar
            onSearch={handleSearch}
            placeholder="Search by name or µID"
            size="md"
            showButton={false}
            className="w-full sm:max-w-xs"
          />
          <FilterSelect
            label="Status"
            allLabel="Status: All"
            options={[
              { label: "Submitted", value: "Submitted" },
              { label: "Trying", value: "Trying" },
            ]}
            value={status}
            onChange={(value) => {
              setStatus(value as InteractionStatus | "");
              setPage(1);
            }}
            className="w-auto rounded-full sm:w-auto"
          />
        </div>
      )}

      {isEmpty ? (
        <StateDisplay
          variant="no-results"
          title={
            isFiltered ? "No matching participants" : "No participants yet"
          }
          description={
            isFiltered
              ? "Try a different name, µID or status."
              : isPublished
                ? "Learners who choose “I'm Trying It” or submit a solution will appear here."
                : "Publish this problem statement so learners can start working on it."
          }
        />
      ) : (
        <Table
          rows={people.map(({ user_id, full_name }) => ({
            id: user_id,
            full_name,
          }))}
          isLoading={isLoading}
          error={error}
          onRetry={() => refetch()}
          page={page}
          perPage={perPage}
          columnOrder={COLUMNS}
          id={isAdmin ? ["id"] : undefined}
          slNoCellClassName="hidden"
          customCellRender={(column, row) => {
            const person = find(row.id);
            if (!person) return null;
            switch (column) {
              case "full_name":
                return (
                  <PersonCell name={person.full_name} muid={person.muid} />
                );
              case "status":
                return (
                  <ProblemStatementParticipationBadge status={person.status} />
                );
              case "submission_url":
                return person.submission_url ? (
                  <a
                    href={person.submission_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={person.submission_url}
                    className="inline-flex max-w-64 items-center gap-1.5 text-brand-blue underline-offset-4 hover:underline"
                  >
                    <ExternalLink
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      {person.submission_url.replace(/^https?:\/\//, "")}
                    </span>
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                ) : (
                  <span className="text-muted-foreground">In progress</span>
                );
              default:
                return (
                  <span className="whitespace-nowrap text-muted-foreground">
                    {person.submitted_at
                      ? `Submitted ${formatDate(person.submitted_at)}`
                      : `Joined ${formatDate(person.created_at)}`}
                  </span>
                );
            }
          }}
          customActionRender={(row) => {
            const person = find(row.id);
            return person ? (
              <RowActionButton
                icon={Trash2}
                tone="destructive"
                label={`Remove ${person.full_name}`}
                onClick={() => setRemoving(person)}
              />
            ) : null;
          }}
        >
          <THead
            columnOrder={COLUMNS}
            onIconClick={() => {}}
            action={isAdmin}
            slNoClassName="hidden"
          />
          {data && (
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              perPage={perPage}
              totalCount={data.pagination.count}
              onPageChange={setPage}
              onPerPageChange={(value) => {
                setPerPage(value);
                setPage(1);
              }}
            />
          )}
          <Blank />
        </Table>
      )}

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.full_name ?? "this participant"}?`}
        description={`${removing?.full_name ?? "This learner"}'s participation and any submitted solution will be permanently removed from this problem statement.`}
        variant="destructive"
        confirmLabel="Remove"
        onConfirm={handleRemove}
        isPending={removeUser.isPending}
      />
    </div>
  );
}
