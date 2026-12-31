/**
 * PublicJobCard
 *
 * 📍 src/features/company-jobs/components/public-job-card.tsx
 *
 * Card for a single public job in the learner's Browse Jobs tab.
 * Uses only CSS-variable-derived colours (no raw Tailwind palette).
 */

import { Briefcase, Calendar, MapPin, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { RemoteImage } from "@/components/ui/remote-image";
import { formatShortDate } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import type { PublicJob } from "../types";

interface PublicJobCardProps {
  job: PublicJob;
  onView: (job: PublicJob) => void;
  /** Its details are showing beside the list. */
  isSelected?: boolean;
}

export function PublicJobCard({
  job,
  onView,
  isSelected = false,
}: PublicJobCardProps) {
  const jobType = job.job_type?.replace(/_/g, " ");
  // Some jobs send "Remote" as both the type and the place.
  const location =
    job.location?.toLowerCase() === jobType?.toLowerCase()
      ? null
      : job.location;

  return (
    <article
      className={cn(
        "relative flex gap-3 rounded-2xl border bg-card p-4 transition-colors focus-within:border-brand-blue hover:border-brand-blue/50",
        isSelected ? "border-brand-blue" : "border-border",
      )}
    >
      <RemoteImage
        src={job.company_logo}
        alt=""
        width={44}
        height={44}
        className="size-11 shrink-0 rounded-xl border border-border object-cover"
        fallback={
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
            <Briefcase className="size-5" aria-hidden="true" />
          </span>
        }
      />
      <div className="min-w-0 flex-1 space-y-1.5">
        <h3 className="font-semibold text-foreground wrap-anywhere">
          <button
            type="button"
            aria-current={isSelected ? "true" : undefined}
            onClick={() => onView(job)}
            className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            {job.title}
          </button>
        </h3>
        {job.company_name && (
          <p className="text-sm text-muted-foreground">{job.company_name}</p>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {job.salary_range && (
            <span className="font-semibold text-foreground">
              {job.salary_range}
            </span>
          )}
          {jobType && (
            <span className="flex items-center gap-1 capitalize">
              <Briefcase className="size-3" aria-hidden="true" />
              {jobType}
            </span>
          )}
          {location && (
            <span className="flex items-center gap-1">
              <MapPin className="size-3" aria-hidden="true" />
              {location}
            </span>
          )}
          {job.created_at && (
            <span className="flex items-center gap-1">
              <Calendar className="size-3" aria-hidden="true" />
              Posted {formatShortDate(job.created_at)}
            </span>
          )}
        </div>
        {(job.stipend || job.certificate_provided || job.eligibility) && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {job.eligibility && (
              <Badge variant={job.eligibility.eligible ? "success" : "warning"}>
                {job.eligibility.eligible ? "Eligible" : "Not eligible yet"}
              </Badge>
            )}
            {job.stipend && (
              <Badge variant="outline">Stipend: {job.stipend}</Badge>
            )}
            {job.certificate_provided && (
              <Badge variant="outline" className="gap-1">
                <Star className="size-3" aria-hidden="true" />
                Certificate
              </Badge>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
