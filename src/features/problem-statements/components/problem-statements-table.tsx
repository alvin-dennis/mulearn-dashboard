"use client";

import { Eye } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import { RowActionButton } from "@/components/dashboard/table/row-action-button";
import Table from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { StateDisplay } from "@/components/ui/state-display";
import { chipColor } from "@/lib/chip-colors";
import { formatDate, formatDeadline, participantCount } from "../lib/format";
import type {
  Pagination as PaginationMeta,
  ProblemStatement,
} from "../types/problem-statement.types";
import { ProblemStatementCompany } from "./problem-statement-company";
import {
  creatorAsOnBehalfOf,
  ProblemStatementOnBehalfOf,
} from "./problem-statement-on-behalf-of";
import { ProblemStatementStatusBadges } from "./problem-statement-status-badge";

const COLUMNS = [
  { column: "title", Label: "Title", isSortable: false },
  { column: "category", Label: "Category", isSortable: false },
  { column: "participants", Label: "Participants", isSortable: false },
  { column: "deadline", Label: "Deadline", isSortable: false },
  { column: "status", Label: "Status", isSortable: false },
];

interface ProblemStatementsTableProps {
  statements: ProblemStatement[];
  onView: (statement: ProblemStatement) => void;
  isManageView?: boolean;
  /** Admin-only: show the user a statement was drafted on behalf of */
  showOnBehalfOf?: boolean;
  isLoading?: boolean;
  /** Leave out when the page draws its own page numbers. */
  paging?: {
    meta: PaginationMeta | undefined;
    page: number;
    perPage: number;
    onPageChange: (page: number) => void;
    onPerPageChange: (perPage: number) => void;
  };
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: ReactNode;
}

export function ProblemStatementsTable({
  statements,
  onView,
  isManageView = false,
  showOnBehalfOf = false,
  isLoading = false,
  paging,
  emptyTitle,
  emptyDescription,
  emptyAction,
}: ProblemStatementsTableProps) {
  if (!isLoading && statements.length === 0) {
    return (
      <StateDisplay
        variant="no-results"
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  const base = isManageView
    ? "/dashboard/manage-problem-statements"
    : "/dashboard/problem-statements";

  return (
    <Table
      rows={statements.map(({ id, title }) => ({ id, title }))}
      isLoading={isLoading}
      page={paging?.page ?? 1}
      perPage={paging?.perPage ?? 10}
      columnOrder={COLUMNS}
      id={["id"]}
      slNoCellClassName="hidden"
      customCellRender={(column, row) => {
        const statement = statements.find((item) => item.id === row.id);
        if (!statement) return null;
        switch (column) {
          case "title":
            return (
              <div className="min-w-0 space-y-1">
                <Link
                  href={`${base}/${statement.id}`}
                  className="rounded font-semibold text-foreground outline-none wrap-anywhere hover:text-brand-blue focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {statement.title}
                </Link>
                <ProblemStatementCompany company={statement.company} />
                <ProblemStatementOnBehalfOf
                  user={
                    showOnBehalfOf
                      ? statement.on_behalf_of
                      : creatorAsOnBehalfOf(statement.creator)
                  }
                  className="text-xs"
                />
                {isManageView && (
                  <p className="text-xs text-muted-foreground">
                    Updated {formatDate(statement.updated_at)}
                  </p>
                )}
              </div>
            );
          case "category":
            return (
              <Badge
                variant="secondary"
                className={chipColor(statement.category)}
              >
                {statement.category}
              </Badge>
            );
          case "participants":
            return (
              <span className="tabular-nums">
                {participantCount(
                  statement.interaction_counts,
                ).toLocaleString()}
              </span>
            );
          case "deadline":
            return (
              <span className="whitespace-nowrap">
                {formatDeadline(statement.deadline)}
              </span>
            );
          default:
            return (
              <ProblemStatementStatusBadges
                statement={statement}
                isManageView={isManageView}
              />
            );
        }
      }}
      customActionRender={(row) => {
        const statement = statements.find((item) => item.id === row.id);
        return statement ? (
          <RowActionButton
            icon={Eye}
            label={`${isManageView ? "Manage" : "Preview"} ${statement.title}`}
            onClick={() => onView(statement)}
          />
        ) : null;
      }}
    >
      <THead
        columnOrder={COLUMNS}
        onIconClick={() => {}}
        action
        slNoClassName="hidden"
      />
      {paging?.meta && paging.meta.count > 0 && (
        <Pagination
          currentPage={paging.page}
          totalPages={Math.max(paging.meta.totalPages, 1)}
          perPage={paging.perPage}
          totalCount={paging.meta.count}
          onPageChange={paging.onPageChange}
          onPerPageChange={paging.onPerPageChange}
        />
      )}
      <Blank />
    </Table>
  );
}
