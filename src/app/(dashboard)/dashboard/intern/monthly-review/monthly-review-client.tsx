"use client";

import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import {
  formatDateOnly,
  getActivityStatusBadge,
  MonthlyReviewForm,
  useMonthlyReviewPrefill,
} from "@/features/intern";

export function MonthlyReviewPageClient() {
  const { data: prefill } = useMonthlyReviewPrefill();
  const status = prefill?.existing_review?.status;

  return (
    <div className="space-y-5">
      <BackLink href="/dashboard/intern" className="mb-2">
        Intern Overview
      </BackLink>
      <PageHeader
        title={
          prefill ? (
            <>
              Your <span className="text-brand-blue">{prefill.month_name}</span>{" "}
              review
            </>
          ) : (
            <>
              Monthly <span className="text-brand-blue">Review</span>
            </>
          )
        }
        description={
          prefill ? (
            <span className="flex flex-wrap items-center gap-2">
              {prefill.window_open ? (
                <Badge variant="success">Window open</Badge>
              ) : (
                <Badge variant="secondary">Window closed</Badge>
              )}
              <span>
                {formatDateOnly(prefill.opens_on)} to{" "}
                {formatDateOnly(prefill.closes_on)} (IST)
              </span>
              {status ? (
                getActivityStatusBadge(status)
              ) : (
                <Badge variant="secondary">Not submitted</Badge>
              )}
            </span>
          ) : (
            "Look back on your month during its last 2 days and the first 2 days of the next."
          )
        }
      />
      <MonthlyReviewForm />
    </div>
  );
}
