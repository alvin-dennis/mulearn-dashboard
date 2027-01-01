"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { ApiError } from "@/api/client";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { StateDisplay } from "@/components/ui/state-display";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUserInfo } from "@/features/auth";
import { ROLES } from "@/lib/auth/roles";
import {
  MANAGE_SORT_DEFAULT,
  MANAGE_SORT_OPTIONS,
  MANAGE_STATUS_PILLS,
} from "../constants/problem-statement.constants";
import { useAdminStatements, useCompanyStatements } from "../hooks";
import type {
  CompanyQueryParams,
  ProblemStatement,
  ProblemStatementStatus,
  ProblemStatementViewMode,
} from "../types/problem-statement.types";
import { ManageProblemStatementsBoard } from "./manage-problem-statements-board";
import { ProblemStatementFormDialog } from "./problem-statement-form-dialog";
import { ProblemStatementsTable } from "./problem-statements-table";

const [DEFAULT_SORT, ...OTHER_SORTS] = MANAGE_SORT_OPTIONS;

export default function ManageProblemStatementsDashboard() {
  const router = useRouter();
  const { data: userInfo, isLoading: isUserLoading } = useUserInfo();
  const userRoles = (userInfo?.roles as string[]) ?? [];
  const isAdmin = userRoles.includes(ROLES.ADMIN);
  const isCompany = userRoles.includes(ROLES.COMPANY);

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<string>(MANAGE_SORT_DEFAULT);
  const [statusFilter, setStatusFilter] = useState<
    ProblemStatementStatus | "all"
  >("all");
  const [viewMode, setViewMode] = useState<ProblemStatementViewMode>("table");
  const [showForm, setShowForm] = useState(false);

  const listParams: CompanyQueryParams = {
    pageIndex: page,
    perPage,
    search: search || undefined,
    status: statusFilter,
    sortBy,
  };

  const companyQuery = useCompanyStatements(listParams, {
    enabled: Boolean(userInfo && !isAdmin && isCompany),
  });
  const adminQuery = useAdminStatements(listParams, {
    enabled: Boolean(userInfo && isAdmin),
  });
  const query = isAdmin ? adminQuery : companyQuery;
  const { data, isLoading: isQueryLoading, isError, error, refetch } = query;
  const isLoading = isUserLoading || isQueryLoading;

  const statements = data?.data ?? [];
  const is403 = error instanceof ApiError && error.status === 403;
  const is404 =
    error instanceof ApiError &&
    (error.status === 404 ||
      error.message?.toLowerCase().includes("not found"));

  const handleCreate = useCallback(() => setShowForm(true), []);
  const handleView = useCallback(
    (s: ProblemStatement) =>
      router.push(`/dashboard/manage-problem-statements/${s.id}`),
    [router],
  );
  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);
  const handleStatus = (status: ProblemStatementStatus | "all") => {
    setStatusFilter(status);
    setPage(1);
  };

  const isUnfiltered = statusFilter === "all" && !search;
  const hasNone =
    isUnfiltered && !isLoading && (!isError || is404) && !statements.length;
  const statusLabel = MANAGE_STATUS_PILLS.find(
    (p) => p.value === statusFilter,
  )?.label.toLowerCase();

  const createButton = (
    <Button onClick={handleCreate}>
      <Plus />
      New Problem Statement
    </Button>
  );
  const empty = isUnfiltered
    ? {
        title: "No problem statements yet",
        description: "Post one and learners can start working on it.",
        action: createButton,
      }
    : {
        title: search
          ? "No matching problem statements"
          : `No ${statusLabel} problem statements`,
        description: search
          ? "Try a different search term or status."
          : "Statements with this status will appear here.",
        action: undefined,
      };

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <>
            Edit Problem <span className="text-brand-blue">Statements</span>
          </>
        }
        description={
          isAdmin
            ? "Every problem statement on µLearn, from companies, communities and µLearn itself."
            : "Create problem statements, publish them to learners, and review submissions."
        }
        // With no statements the button below is enough, and without access
        // it wouldn't work.
        action={is403 || hasNone ? undefined : createButton}
      />

      {is403 ? (
        <StateDisplay
          variant="no-access"
          title="You can't manage problem statements"
          description="Only verified company owners and admins can create and manage problem statements."
        />
      ) : (
        <>
          <div className="space-y-4">
            {viewMode === "table" && (
              <Tabs
                value={statusFilter}
                onValueChange={(v) =>
                  handleStatus(v as ProblemStatementStatus | "all")
                }
              >
                <TabsList>
                  {MANAGE_STATUS_PILLS.map((pill) => (
                    <TabsTrigger key={pill.value} value={pill.value}>
                      {pill.label}
                      {pill.value === statusFilter && data && !search
                        ? ` (${data.pagination.count.toLocaleString()})`
                        : null}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <SearchBar
                onSearch={handleSearch}
                placeholder="Search problem statements"
                size="md"
                showButton={false}
                className="w-full sm:max-w-xs"
              />
              <FilterSelect
                label="Sort by"
                allLabel={DEFAULT_SORT.label}
                options={OTHER_SORTS}
                value={sortBy === DEFAULT_SORT.value ? "" : sortBy}
                onChange={(value) => {
                  setSortBy(value || DEFAULT_SORT.value);
                  setPage(1);
                }}
                className="w-auto rounded-full sm:w-auto"
              />
              <FilterSelect
                label="Layout"
                allLabel="View: Table"
                options={[{ label: "View: Board", value: "board" }]}
                value={viewMode === "board" ? "board" : ""}
                onChange={(value) =>
                  setViewMode(value === "board" ? "board" : "table")
                }
                className="w-auto rounded-full sm:w-auto"
              />
            </div>
          </div>

          {isError && !is404 ? (
            <QueryErrorState
              title="Couldn't load problem statements"
              error={error}
              onRetry={() => refetch()}
            />
          ) : viewMode === "board" && userInfo && !hasNone ? (
            <ManageProblemStatementsBoard
              isAdmin={isAdmin}
              search={search}
              sortBy={sortBy}
              onShowAll={(status) => {
                handleStatus(status);
                setViewMode("table");
              }}
            />
          ) : (
            <ProblemStatementsTable
              statements={statements}
              isManageView
              showOnBehalfOf={isAdmin}
              onView={handleView}
              isLoading={isLoading}
              paging={{
                meta: data?.pagination,
                page,
                perPage,
                onPageChange: setPage,
                onPerPageChange: (value) => {
                  setPerPage(value);
                  setPage(1);
                },
              }}
              emptyTitle={empty.title}
              emptyDescription={empty.description}
              emptyAction={empty.action}
            />
          )}
        </>
      )}

      <ProblemStatementFormDialog
        open={showForm}
        mode={isAdmin ? "admin-create" : "company-create"}
        onClose={() => setShowForm(false)}
        onSuccess={(created) => {
          setShowForm(false);
          router.push(`/dashboard/manage-problem-statements/${created.id}`);
        }}
      />
    </div>
  );
}
