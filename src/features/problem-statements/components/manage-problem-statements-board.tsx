"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { chipColor } from "@/lib/chip-colors";
import { useAdminStatements, useCompanyStatements } from "../hooks";
import {
  formatDeadline,
  markdownToPlainText,
  participantCount,
  pluralize,
} from "../lib/format";
import type {
  ProblemStatement,
  ProblemStatementStatus,
} from "../types/problem-statement.types";
import { ProblemStatementCompany } from "./problem-statement-company";
import { ProblemStatementOnBehalfOf } from "./problem-statement-on-behalf-of";
import { ProblemStatementStatusBadges } from "./problem-statement-status-badge";

const STATUSES: ProblemStatementStatus[] = [
  "Draft",
  "Published",
  "Unpublished",
];
const PER_COLUMN = 5;

interface BoardProps {
  isAdmin: boolean;
  search: string;
  sortBy: string;
  /** Opens every statement with this status in the table. */
  onShowAll: (status: ProblemStatementStatus) => void;
}

/** The statements in three columns, one for each status. */
export function ManageProblemStatementsBoard(props: BoardProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {STATUSES.map((status) => (
        <BoardColumn key={status} status={status} {...props} />
      ))}
    </div>
  );
}

function BoardColumn({
  status,
  isAdmin,
  search,
  sortBy,
  onShowAll,
}: BoardProps & { status: ProblemStatementStatus }) {
  const params = {
    pageIndex: 1,
    perPage: PER_COLUMN,
    search: search || undefined,
    status,
    sortBy,
  };
  const companyQuery = useCompanyStatements(params, { enabled: !isAdmin });
  const adminQuery = useAdminStatements(params, { enabled: isAdmin });
  const query = isAdmin ? adminQuery : companyQuery;
  const statements = query.data?.data ?? [];
  const count = query.data?.pagination.count ?? 0;

  return (
    <section aria-label={status} className="space-y-3 rounded-2xl bg-muted p-3">
      <div className="flex items-center justify-between gap-2 px-1">
        <h2 className="text-base font-semibold text-foreground">{status}</h2>
        {query.data && (
          <span className="text-sm font-medium text-muted-foreground tabular-nums">
            {count.toLocaleString()}
          </span>
        )}
      </div>

      {query.isLoading ? (
        [0, 1, 2].map((key) => (
          <Skeleton key={key} className="h-32 rounded-xl bg-card" />
        ))
      ) : query.isError ? (
        <QueryErrorState
          title="These didn't load"
          error={query.error}
          onRetry={() => query.refetch()}
        />
      ) : statements.length === 0 ? (
        <StateDisplay
          variant="no-results"
          size="sm"
          titleAs="h3"
          title={`No ${status.toLowerCase()} statements`}
          description={
            search
              ? "Try a different search term."
              : "Statements with this status will appear here."
          }
        />
      ) : (
        statements.map((statement) => (
          <BoardCard
            key={statement.id}
            statement={statement}
            isAdmin={isAdmin}
          />
        ))
      )}

      {count > PER_COLUMN && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onShowAll(status)}
        >
          View all {count.toLocaleString()}
          <span className="sr-only"> {status.toLowerCase()} statements</span>
        </Button>
      )}
    </section>
  );
}

function BoardCard({
  statement,
  isAdmin,
}: {
  statement: ProblemStatement;
  isAdmin: boolean;
}) {
  const extraSkills = statement.skills.length - 2;
  return (
    // The title's link covers the card.
    <article className="relative space-y-2 rounded-xl border border-border bg-card p-3 transition-colors focus-within:border-brand-blue hover:border-brand-blue/50">
      <h3 className="text-sm font-semibold leading-snug text-foreground wrap-anywhere">
        <Link
          href={`/dashboard/manage-problem-statements/${statement.id}`}
          className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
        >
          {statement.title}
        </Link>
      </h3>
      <ProblemStatementCompany company={statement.company} />
      {isAdmin && (
        <ProblemStatementOnBehalfOf
          user={statement.on_behalf_of}
          className="text-xs"
        />
      )}
      <p className="line-clamp-2 text-xs text-muted-foreground wrap-anywhere">
        {markdownToPlainText(statement.description)}
      </p>
      <p className="text-xs text-muted-foreground">
        {formatDeadline(statement.deadline)} ·{" "}
        {pluralize(
          participantCount(statement.interaction_counts),
          "participant",
        )}
      </p>
      <div className="flex flex-wrap gap-1.5">
        <ProblemStatementStatusBadges statement={statement} isManageView />
        <Badge variant="secondary" className={chipColor(statement.category)}>
          {statement.category}
        </Badge>
        {statement.skills.slice(0, 2).map((skill) => (
          <Badge key={skill} variant="secondary">
            {skill}
          </Badge>
        ))}
        {extraSkills > 0 && <Badge variant="secondary">+{extraSkills}</Badge>}
      </div>
    </article>
  );
}
