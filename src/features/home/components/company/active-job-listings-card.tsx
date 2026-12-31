"use client";

import {
  BriefcaseBusiness,
  Building2,
  IndianRupee,
  Lock,
  MapPin,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { type Job, useJobApplicants, useJobs } from "@/features/company-jobs";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  Active: "bg-success/15 text-success",
  Inactive: "bg-muted text-muted-foreground",
  Draft: "bg-warning/15 text-warning",
};

function JobRow({ job }: { job: Job }) {
  const statusStyle = STATUS_STYLES[job.status] ?? STATUS_STYLES.Draft;

  const embeddedCount =
    job.applicant_count ??
    job.applications_count ??
    job.total_applicants ??
    job.applicantCount ??
    job.applicationsCount;

  const hasEmbeddedCount =
    embeddedCount !== undefined && embeddedCount !== null;

  const { data: applicantData } = useJobApplicants(
    job.id,
    { perPage: 1 },
    { enabled: !hasEmbeddedCount },
  );

  const applicantCount = hasEmbeddedCount
    ? embeddedCount
    : (applicantData?.pagination.count ?? "—");

  return (
    <Link
      href={`/dashboard/company/jobs/${job.id}`}
      className="group flex cursor-pointer items-center justify-between rounded-lg border-b border-border px-2 -mx-2 py-3.5 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 last:border-b-0"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
            {job.title}
          </p>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold",
              statusStyle,
            )}
          >
            {job.status.toLowerCase()}
          </span>
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <BriefcaseBusiness className="size-3" />
            {job.job_type}
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="size-3" />
            {job.location}
          </span>
          {job.salary_range && (
            <span className="flex items-center gap-1">
              <IndianRupee className="size-3" />
              {job.salary_range}
            </span>
          )}
        </div>
      </div>
      <div className="ml-4 shrink-0 text-right">
        <p className="text-lg font-bold text-foreground">{applicantCount}</p>
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          applicants
        </p>
      </div>
    </Link>
  );
}

export function ActiveJobListingsCard({
  isVerified = true,
}: {
  isVerified?: boolean;
}) {
  // JobsListParams does not support a status filter — filter client-side
  const { data, isLoading, error, refetch } = useJobs({ pageIndex: 1 });
  const jobs = (data?.jobs ?? []).filter((j) => j.status === "Active");

  return (
    <Card
      className={`rounded-2xl border bg-card shadow-sm relative ${!isVerified ? "opacity-70 pointer-events-none" : ""}`}
    >
      <CardHeader className="flex-row items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-brand-blue/10">
            <Building2 className="size-4 text-brand-blue" />
          </div>
          <CardTitle className="flex items-center gap-1.5 text-base font-bold text-foreground">
            {!isVerified && <Lock className="size-4" />}
            Active Job Listings
          </CardTitle>
        </div>
        {!isVerified ? (
          <span className="inline-flex items-center rounded-full bg-muted px-2 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Locked
          </span>
        ) : (
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard/company/jobs/create">
              <Plus className="size-3.5" />
              Post New
            </Link>
          </Button>
        )}
      </CardHeader>
      <CardContent className="px-5 pb-5 pt-0">
        {!isVerified ? (
          <div className="py-10 text-center">
            <p className="text-sm text-muted-foreground">
              Available after company verification.
            </p>
          </div>
        ) : isLoading ? (
          <div className="space-y-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between py-1">
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-48 rounded" />
                  <Skeleton className="h-3 w-64 rounded" />
                </div>
                <Skeleton className="h-8 w-12 rounded" />
              </div>
            ))}
          </div>
        ) : error && !data ? (
          <QueryErrorState
            title="Couldn't load your jobs"
            error={error}
            onRetry={() => refetch()}
          />
        ) : jobs.length === 0 ? (
          <StateDisplay
            variant="no-opportunities"
            size="sm"
            titleAs="h3"
            className="py-4"
            title="No active jobs"
            description="Jobs you publish are listed here with their applicant count."
            action={
              <Button asChild size="sm" variant="outline">
                <Link href="/dashboard/company/jobs">View all jobs</Link>
              </Button>
            }
          />
        ) : (
          <div>
            {jobs.slice(0, 6).map((job) => (
              <JobRow key={job.id} job={job} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
