"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { QueryErrorState } from "@/components/ui/query-error-state";
import {
  CompanyStatusGuard,
  JOB_SORT_DEFAULT,
  JOBS_DEFAULT_PAGE_INDEX,
  JOBS_DEFAULT_PAGE_SIZE,
  type JobSortValue,
  JobsEmptyState,
  JobsList,
  JobsListSkeleton,
  JobsPageHeader,
  useCompanyAccess,
  useJobs,
} from "@/features/company-jobs";
import { PendingJobApprovals } from "@/features/company-jobs/components/pending-job-approvals";
import { useDebounce } from "@/hooks/use-debounce";

export function CompanyJobsPageClient() {
  const router = useRouter();
  const { can } = useCompanyAccess();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(JOBS_DEFAULT_PAGE_INDEX);
  // Newest listings first. The backend model declares no Meta.ordering, so
  // without an explicit sort the database is free to return rows in any order.
  const [sortBy, setSortBy] = useState<JobSortValue>(JOB_SORT_DEFAULT);
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, isError, error, refetch } = useJobs({
    pageIndex: page,
    perPage: JOBS_DEFAULT_PAGE_SIZE,
    search: debouncedSearch || undefined,
    sortBy,
  });

  const handleCreateJob = useCallback(() => {
    router.push("/dashboard/company/jobs/create");
  }, [router]);

  const handleViewJob = useCallback(
    (jobId: string) => {
      router.push(`/dashboard/company/jobs/${jobId}`);
    },
    [router],
  );

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    setPage(JOBS_DEFAULT_PAGE_INDEX); // Reset to first page on search
  }, []);

  const handleSortChange = useCallback((value: JobSortValue) => {
    setSortBy(value);
    setPage(JOBS_DEFAULT_PAGE_INDEX); // Page 1 of the new order, not the old
  }, []);

  return (
    <CompanyStatusGuard>
      <div className="space-y-6">
        <JobsPageHeader
          searchValue={search}
          onSearchChange={handleSearchChange}
          onCreateJob={handleCreateJob}
          totalJobs={data?.pagination.count}
          sortBy={sortBy}
          onSortChange={handleSortChange}
        />

        {/* Mentor-submitted jobs waiting for the owner or a co-admin */}
        {can.approveJobs && <PendingJobApprovals onViewJob={handleViewJob} />}

        {/* Loading */}
        {isLoading && <JobsListSkeleton />}

        {/* Error */}
        {isError && !isLoading && (
          <QueryErrorState
            title="Couldn't load your jobs"
            error={error}
            onRetry={() => refetch()}
          />
        )}

        {/* Empty state */}
        {!isLoading &&
          !isError &&
          data &&
          (!data.jobs || data.jobs.length === 0) && (
            <JobsEmptyState
              onCreateJob={handleCreateJob}
              hasSearchFilter={!!debouncedSearch}
            />
          )}

        {/* Job list */}
        {!isLoading && !isError && data?.jobs && data.jobs.length > 0 && (
          <JobsList
            jobs={data.jobs}
            pagination={data.pagination}
            currentPage={page}
            onPageChange={setPage}
            onViewJob={handleViewJob}
          />
        )}
      </div>
    </CompanyStatusGuard>
  );
}
