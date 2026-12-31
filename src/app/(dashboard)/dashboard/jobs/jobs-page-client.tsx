"use client";

import { Briefcase, FileText, Search, X } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ApplicationsTable,
  JobDetailModal,
  JobDetailPanel,
  PublicJobCard,
} from "@/features/company-jobs/components";
import {
  useLearnerApplications,
  usePublicJobs,
} from "@/features/company-jobs/hooks";
import type { JobSortValue, PublicJob } from "@/features/company-jobs/types";
import { useDebounce } from "@/hooks/use-debounce";

const JOB_SORT_OPTIONS = [
  { value: "-created_at", label: "Newest First" },
  { value: "created_at", label: "Oldest First" },
  { value: "title", label: "Title (A → Z)" },
  { value: "-title", label: "Title (Z → A)" },
] as const;

const APP_SORT_OPTIONS = [
  { value: "-appliedAt", label: "Newest First" },
  { value: "appliedAt", label: "Oldest First" },
] as const;

const JOBS_PER_PAGE = 10;
const APPLICATIONS_PER_PAGE = 10;

/** Wide enough to show a job beside the list. */
const WIDE_QUERY = "(min-width: 1024px)";

function subscribeToWidth(onChange: () => void) {
  const query = window.matchMedia(WIDE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * How many items the server really puts on a page. It can ignore the size we
 * ask for, which would make "Showing 1–21" wrong.
 */
function getPageSize(
  requested: number,
  page: number,
  shown: number,
  { count, totalPages }: { count: number; totalPages: number },
) {
  if (totalPages <= 1 || shown === 0) return requested;
  if (page < totalPages) return shown;
  return Math.round((count - shown) / (totalPages - 1)) || requested;
}

function JobsSkeleton() {
  return (
    <div
      aria-busy="true"
      className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
    >
      <div className="space-y-3">
        {["one", "two", "three", "four", "five"].map((key) => (
          <div
            key={key}
            className="flex gap-3 rounded-2xl border border-border bg-card p-4"
          >
            <Skeleton className="size-11 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-3/4 rounded-full" />
              <Skeleton className="h-4 w-1/3 rounded-full" />
              <Skeleton className="h-3 w-2/3 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </div>
        ))}
      </div>
      <div className="hidden space-y-5 rounded-2xl border border-border bg-card p-6 lg:block">
        <div className="flex gap-4">
          <Skeleton className="size-14 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-6 w-2/3 rounded-full" />
            <Skeleton className="h-4 w-1/2 rounded-full" />
          </div>
        </div>
        <Skeleton className="h-10 w-40 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
      </div>
    </div>
  );
}

function CountBadge({ count }: { count: number | undefined }) {
  if (!count) return null;
  return (
    <span className="ml-1 rounded-full bg-background px-1.5 py-0.5 text-xs font-semibold text-foreground">
      {count}
    </span>
  );
}

export function LearnerJobsPageClient() {
  const [tab, setTab] = useState<"browse" | "applications">("browse");
  const [search, setSearch] = useState("");
  const [jobPageIndex, setJobPageIndex] = useState(1);
  const [pageIndex, setPageIndex] = useState(1);
  const [jobSortBy, setJobSortBy] = useState<JobSortValue>("-created_at");
  const [appSortBy, setAppSortBy] = useState<string>("-appliedAt");
  const [selectedJob, setSelectedJob] = useState<PublicJob | null>(null);
  const debouncedSearch = useDebounce(search, 300);
  const isWide = useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia(WIDE_QUERY).matches,
    () => false,
  );

  const {
    data: publicJobsData,
    isLoading: loadingJobs,
    isError: jobsError,
    error: jobsFailure,
    refetch: refetchJobs,
  } = usePublicJobs({
    search: debouncedSearch || undefined,
    perPage: JOBS_PER_PAGE,
    pageIndex: jobPageIndex,
    sortBy: jobSortBy,
  });

  const {
    data: applicationsData,
    isLoading: loadingApplications,
    isError: applicationsError,
    error: applicationsFailure,
    refetch: refetchApplications,
  } = useLearnerApplications({
    search: debouncedSearch || undefined,
    perPage: APPLICATIONS_PER_PAGE,
    sortBy: appSortBy,
    pageIndex: pageIndex,
  });

  const jobs = publicJobsData?.jobs ?? [];
  const applications = applicationsData?.applications ?? [];
  const jobPages = publicJobsData?.pagination;
  const applicationPages = applicationsData?.pagination;
  // Beside the list there's always a job: the picked one, or the first.
  const shownJob =
    jobs.find((job) => job.id === selectedJob?.id) ?? jobs[0] ?? null;

  const handleSearch = (value: string) => {
    setSearch(value);
    setJobPageIndex(1);
    setPageIndex(1);
  };

  const handleJobPageChange = (page: number) => {
    setJobPageIndex(page);
    setSelectedJob(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const clearSearchButton = (
    <Button variant="outline" size="sm" onClick={() => handleSearch("")}>
      Clear search
    </Button>
  );

  const isBrowsing = tab === "browse";
  const searchLabel = isBrowsing ? "Search jobs" : "Search applications";
  const applicationsPageSize = applicationPages
    ? getPageSize(
        APPLICATIONS_PER_PAGE,
        pageIndex,
        applications.length,
        applicationPages,
      )
    : APPLICATIONS_PER_PAGE;

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <>
            Find your next <span className="text-brand-blue">job</span>
          </>
        }
        description="Discover opportunities that match your skills and karma level."
      />

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <TabsList>
            <TabsTrigger value="browse" className="gap-2">
              <Briefcase className="size-3.5" />
              Browse Jobs
              <CountBadge count={jobPages?.count} />
            </TabsTrigger>
            <TabsTrigger value="applications" className="gap-2">
              <FileText className="size-3.5" />
              My Applications
              <CountBadge count={applicationPages?.count} />
            </TabsTrigger>
          </TabsList>

          <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="jobs-search"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder={`${searchLabel}…`}
                aria-label={searchLabel}
                className="h-10 rounded-full pr-10 pl-9 text-sm"
              />
              {search && (
                <Button
                  type="button"
                  variant="plain"
                  size="icon-sm"
                  aria-label="Clear search"
                  onClick={() => handleSearch("")}
                  className="absolute top-1/2 right-1 -translate-y-1/2"
                >
                  <X className="size-4" />
                </Button>
              )}
            </div>

            <Select
              value={isBrowsing ? jobSortBy : appSortBy}
              onValueChange={(value) => {
                if (isBrowsing) {
                  setJobSortBy(value as JobSortValue);
                  setJobPageIndex(1);
                } else {
                  setAppSortBy(value);
                  setPageIndex(1);
                }
              }}
            >
              <SelectTrigger
                aria-label={isBrowsing ? "Sort jobs" : "Sort applications"}
                className="rounded-full px-4 data-[size=default]:h-10"
              >
                <span>
                  Sort: <SelectValue />
                </span>
              </SelectTrigger>
              <SelectContent align="end">
                {(isBrowsing ? JOB_SORT_OPTIONS : APP_SORT_OPTIONS).map(
                  (option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ),
                )}
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value="browse" className="mt-4">
          {loadingJobs ? (
            <JobsSkeleton />
          ) : jobsError ? (
            <QueryErrorState
              title="Couldn't load jobs"
              error={jobsFailure}
              onRetry={() => refetchJobs()}
            />
          ) : jobs.length === 0 ? (
            <StateDisplay
              variant={debouncedSearch ? "no-results" : "no-opportunities"}
              title={
                debouncedSearch
                  ? `No jobs match "${debouncedSearch}"`
                  : "No jobs open right now"
              }
              description={
                debouncedSearch
                  ? "Try a different word, or clear the search to see every job."
                  : "New openings show up here as companies post them."
              }
              action={debouncedSearch ? clearSearchButton : undefined}
            />
          ) : (
            <>
              <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start">
                <ul className="space-y-3">
                  {jobs.map((job) => (
                    <li key={job.id}>
                      <PublicJobCard
                        job={job}
                        onView={setSelectedJob}
                        isSelected={isWide && job.id === shownJob?.id}
                      />
                    </li>
                  ))}
                </ul>
                {isWide && shownJob && (
                  <JobDetailPanel
                    key={shownJob.id}
                    job={shownJob}
                    isViewCounted={shownJob.id === selectedJob?.id}
                    className="sticky top-23 max-h-[calc(100dvh-7.5rem)] overflow-hidden rounded-2xl border border-border bg-card"
                  />
                )}
              </div>

              {jobPages && jobPages.totalPages > 1 && (
                <Pagination
                  currentPage={jobPageIndex}
                  totalPages={jobPages.totalPages}
                  perPage={getPageSize(
                    JOBS_PER_PAGE,
                    jobPageIndex,
                    jobs.length,
                    jobPages,
                  )}
                  totalCount={jobPages.count}
                  onPageChange={handleJobPageChange}
                />
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="applications" className="mt-4">
          {applicationsError ? (
            <QueryErrorState
              title="Couldn't load your applications"
              error={applicationsFailure}
              onRetry={() => refetchApplications()}
            />
          ) : !loadingApplications &&
            applications.length === 0 &&
            debouncedSearch ? (
            <StateDisplay
              variant="no-results"
              title={`No applications match "${debouncedSearch}"`}
              description="Try a different word, or clear the search to see all of yours."
              action={clearSearchButton}
            />
          ) : !loadingApplications && applications.length === 0 ? (
            <StateDisplay
              variant="no-opportunities"
              title="No applications yet"
              description="Browse jobs and hit Apply to get started."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setTab("browse")}
                >
                  Browse Jobs
                </Button>
              }
            />
          ) : (
            <ApplicationsTable
              applications={applications}
              isLoading={loadingApplications}
              page={pageIndex}
              perPage={applicationsPageSize}
            >
              {applicationPages && applicationPages.totalPages > 1 && (
                <Pagination
                  currentPage={pageIndex}
                  totalPages={applicationPages.totalPages}
                  perPage={applicationsPageSize}
                  totalCount={applicationPages.count}
                  onPageChange={setPageIndex}
                />
              )}
            </ApplicationsTable>
          )}
        </TabsContent>
      </Tabs>

      {!isWide && (
        <JobDetailModal
          job={selectedJob}
          open={!!selectedJob}
          onOpenChange={(open) => !open && setSelectedJob(null)}
        />
      )}
    </div>
  );
}
