"use client";

/**
 * Create Job Page Client
 *
 * 4-step stepper for creating a new job.
 * After creation, creates rules (if any) then redirects to detail page.
 */

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { BackLink } from "@/components/ui/back-link";
import {
  CompanyStatusGuard,
  JobStepper,
} from "@/features/company-jobs/components";
import { useCreateJob } from "@/features/company-jobs/hooks";
import { buildCreateJobPayload } from "@/features/company-jobs/lib";
import type { JobFormValues } from "@/features/company-jobs/schemas";
import type { JobRule } from "@/features/company-jobs/types";

export function CreateJobPageClient() {
  const router = useRouter();
  const createJobMutation = useCreateJob();

  const handleCancel = useCallback(() => {
    router.push("/dashboard/company/jobs");
  }, [router]);

  const handleSubmit = useCallback(
    async (values: JobFormValues, rules: JobRule[]) => {
      try {
        const result = await createJobMutation.mutateAsync(
          buildCreateJobPayload(values, rules),
        );

        const jobId = result.id;
        router.push(`/dashboard/company/jobs/${jobId}`);
      } catch {
        // Error is handled by the mutation's onError handler
      }
    },
    [createJobMutation, router],
  );

  return (
    <CompanyStatusGuard>
      <div className="space-y-6">
        {/* Page title */}
        <div className="min-w-0">
          <BackLink href="/dashboard/company/jobs" className="mb-2">
            Jobs
          </BackLink>
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Create Job
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Post a new job listing in 4 easy steps
          </p>
        </div>

        {/* Stepper */}
        <JobStepper
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={createJobMutation.isPending}
        />
      </div>
    </CompanyStatusGuard>
  );
}
