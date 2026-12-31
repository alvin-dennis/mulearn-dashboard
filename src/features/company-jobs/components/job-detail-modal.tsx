/**
 * Job details
 *
 * 📍 src/features/company-jobs/components/job-detail-modal.tsx
 *
 * Every field of a public job, and the form to apply with an optional cover
 * note. `JobDetailPanel` sits beside the list on laptops; `JobDetailModal`
 * puts the same panel in a sheet on smaller screens.
 */

"use client";

import {
  Award,
  Banknote,
  Briefcase,
  Calendar,
  CheckCircle,
  Clock,
  MapPin,
  Package,
  ShieldAlert,
  Timer,
} from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MarkdownRenderer } from "@/components/ui/markdown-renderer";
import { RemoteImage } from "@/components/ui/remote-image";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { formatShortDate } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import { formatNumericRuleValue } from "../constants";
import {
  useApplyJob,
  useEligibilitySkills,
  useLearnerApplications,
  useResubmitApplication,
  useTrackJobView,
} from "../hooks";
import type { PublicJob } from "../types";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      {children}
    </section>
  );
}

function Fact({
  icon: Icon,
  children,
}: {
  icon: typeof Clock;
  children: ReactNode;
}) {
  return (
    <div className="flex w-fit items-center gap-2 rounded-xl bg-muted px-3 py-2 text-sm">
      <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

/** Deliverables arrive as a list, a JSON list in a string, or comma-separated. */
function getDeliverables(deliverables: PublicJob["deliverables"]): string[] {
  if (Array.isArray(deliverables)) return deliverables;
  if (typeof deliverables !== "string") return [];
  const trimmed = deliverables.trim();
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
    } catch {
      // Not JSON after all; read it as comma-separated below.
    }
  }
  return trimmed
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

interface JobDetailPanelProps {
  job: PublicJob;
  /** Counts a view for the company. Off for a job nobody picked. */
  isViewCounted: boolean;
  /** Adds a Cancel button and closes after applying. */
  onClose?: () => void;
  className?: string;
}

/** Give it `key={job.id}`, so a typed link never carries over to another job. */
export function JobDetailPanel({
  job,
  isViewCounted,
  onClose,
  className,
}: JobDetailPanelProps) {
  const [coverNote, setCoverNote] = useState("");
  const [resumeLink, setResumeLink] = useState("");
  const [isLinkMissing, setIsLinkMissing] = useState(false);
  const resumeRef = useRef<HTMLInputElement>(null);
  const {
    mutate: apply,
    isPending: isApplying,
    isSuccess: applySuccess,
  } = useApplyJob();
  const {
    mutate: resubmit,
    isPending: isResubmitting,
    isSuccess: resubmitSuccess,
  } = useResubmitApplication();
  const { mutate: trackView } = useTrackJobView();

  const { data: appsResponse } = useLearnerApplications();
  const existingApp = appsResponse?.applications.find(
    (app) => app.job.id === job.id,
  );
  const canResubmit =
    existingApp?.status === "rejected" || existingApp?.status === "withdrawn";
  const isAlreadyApplied = existingApp && !canResubmit;
  const isPending = isApplying || isResubmitting;
  const isSuccess = applySuccess || resubmitSuccess;
  // A job that is not Active (e.g. Closed) no longer accepts applications.
  const isClosed = job.status != null && job.status !== "Active";
  // jobs/all/ computes eligibility for the signed-in learner; the backend
  // refuses applications that miss a rule, so say why up front.
  const isIneligible = job.eligibility?.eligible === false;
  const unmetReasons = (job.eligibility?.rules ?? [])
    .filter((rule) => !rule.met && rule.message)
    .map((rule) => rule.message as string);
  const hasSkillRule = !!job.rules?.some((r) => r.rule_type === "skill");
  const { data: skills } = useEligibilitySkills(hasSkillRule);
  const ruleValueLabel = (ruleType: string, ruleValue: string) =>
    ruleType === "skill"
      ? (skills?.find((s) => s.id === ruleValue)?.name ?? "A required skill")
      : formatNumericRuleValue(ruleType, ruleValue);

  useEffect(() => {
    if (isViewCounted) trackView(job.id);
  }, [isViewCounted, job.id, trackView]);

  const handleApply = () => {
    if (isAlreadyApplied) return;
    if (!resumeLink.trim()) {
      setIsLinkMissing(true);
      resumeRef.current?.focus();
      return;
    }

    const payload = {
      resume_link: resumeLink.trim(),
      cover_letter: coverNote.trim() || undefined,
    };
    const options = {
      onSuccess: () => {
        if (onClose) setTimeout(onClose, 1200);
      },
    };

    if (canResubmit && existingApp) {
      resubmit({ appId: existingApp.id, payload }, options);
    } else {
      apply({ jobId: job.id, ...payload }, options);
    }
  };

  const jobType = job.job_type?.replace(/_/g, " ");
  const location =
    job.location?.toLowerCase() === jobType?.toLowerCase()
      ? null
      : job.location;
  const deliverables = getDeliverables(job.deliverables);

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      {/* Header */}
      <div className="flex shrink-0 gap-4 border-b border-border px-6 py-5">
        <RemoteImage
          src={job.company_logo}
          alt=""
          width={56}
          height={56}
          className="size-14 shrink-0 rounded-xl border border-border object-cover"
          fallback={
            <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
              <Briefcase className="size-6" aria-hidden="true" />
            </span>
          }
        />
        <div className={cn("min-w-0 space-y-1.5", onClose && "pr-8")}>
          <h2
            data-job-title
            tabIndex={-1}
            className="text-xl leading-tight font-bold text-foreground outline-none wrap-anywhere"
          >
            {job.title}
          </h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {job.company_name && (
              <span className="font-medium text-foreground">
                {job.company_name}
              </span>
            )}
            {location && (
              <span className="flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden="true" />
                {location}
              </span>
            )}
            {job.created_at && (
              <span className="flex items-center gap-1">
                <Calendar className="size-3.5" aria-hidden="true" />
                Posted {formatShortDate(job.created_at)}
              </span>
            )}
          </div>
          {jobType && (
            <Badge variant="secondary" className="capitalize">
              <Briefcase className="mr-1 size-3" aria-hidden="true" />
              {jobType}
            </Badge>
          )}
        </div>
      </div>

      {/* Scrollable body */}
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-5">
        {(job.salary_range || job.stipend || job.hourly_rate) && (
          <Section title="Compensation">
            <div className="flex flex-wrap gap-2">
              {job.salary_range && (
                <Fact icon={Banknote}>{job.salary_range}</Fact>
              )}
              {job.stipend && (
                <Fact icon={Banknote}>Stipend: {job.stipend}</Fact>
              )}
              {job.hourly_rate && (
                <Fact icon={Banknote}>₹{job.hourly_rate}/hr</Fact>
              )}
            </div>
          </Section>
        )}

        {job.experience && (
          <Section title="Requirements">
            <Fact icon={Timer}>{job.experience}</Fact>
          </Section>
        )}

        {job.job_description && (
          <Section title="Job Description">
            <MarkdownRenderer
              content={job.job_description}
              className="text-sm"
            />
          </Section>
        )}

        {job.duration_value && job.duration_unit && (
          <Section title="Duration">
            <Fact icon={Clock}>
              {job.duration_value} {job.duration_unit}
            </Fact>
          </Section>
        )}

        {job.deliverables && (
          <Section title="Deliverables">
            <ul className="space-y-1.5">
              {(deliverables.length > 0 ? deliverables : ["Not specified"]).map(
                (item) => (
                  <li key={item} className="flex items-start gap-2 text-sm">
                    <Package
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ),
              )}
            </ul>
          </Section>
        )}

        {job.certificate_provided && (
          <Section title="Perks">
            <Fact icon={Award}>Certificate Provided</Fact>
          </Section>
        )}

        {job.rules && job.rules.length > 0 && (
          <Section title="Eligibility Rules">
            <ul className="space-y-1.5">
              {job.rules.map((rule) => (
                <li key={rule.id} className="flex items-start gap-2 text-sm">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>
                    {ruleValueLabel(rule.rule_type, rule.rule_value)}
                    {rule.rule_type && (
                      <span className="ml-1.5 text-xs text-muted-foreground capitalize">
                        ({rule.rule_type.replace(/_/g, " ")})
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Separator />

        {isSuccess || isAlreadyApplied ? (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-success/20 bg-success/10 px-4 py-3"
          >
            <CheckCircle className="mt-0.5 size-5 shrink-0 text-success" />
            <div>
              <p className="text-sm font-semibold text-success">
                {isSuccess ? "Application submitted!" : "Already applied"}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Track your application in the My Applications tab.
              </p>
            </div>
          </div>
        ) : isClosed ? null : isIneligible ? (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3"
          >
            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-warning" />
            <div>
              <p className="text-sm font-semibold text-foreground">
                You don&apos;t meet this job&apos;s requirements yet
              </p>
              {unmetReasons.length > 0 && (
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-muted-foreground">
                  {unmetReasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="job-resume-link">
                Resume Link <span className="text-destructive">*</span>
              </Label>
              <Input
                ref={resumeRef}
                id="job-resume-link"
                type="url"
                placeholder="e.g., Google Drive, Notion, Portfolio URL…"
                value={resumeLink}
                onChange={(e) => {
                  setResumeLink(e.target.value);
                  setIsLinkMissing(false);
                }}
                disabled={isPending}
                required
                aria-invalid={isLinkMissing}
                aria-describedby={
                  isLinkMissing ? "job-resume-error" : undefined
                }
              />
              {isLinkMissing && (
                <p id="job-resume-error" className="text-xs text-destructive">
                  Add a link to your resume to apply.
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="job-cover-note">
                Cover note{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </Label>
              <Textarea
                id="job-cover-note"
                placeholder="Tell the company why you're a great fit…"
                rows={3}
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                className="resize-none"
                disabled={isPending}
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex shrink-0 items-center justify-end gap-2 border-t border-border px-6 py-4 empty:hidden">
        {isClosed && !isSuccess && (
          <p className="mr-auto text-sm text-muted-foreground">
            This job is no longer accepting applications.
          </p>
        )}
        {onClose && (
          <Button variant="outline" onClick={onClose}>
            {isSuccess ? "Close" : "Cancel"}
          </Button>
        )}
        {!isSuccess && !isClosed && (
          <Button
            onClick={handleApply}
            disabled={isPending || isAlreadyApplied || isIneligible}
          >
            {isAlreadyApplied
              ? "Already Applied"
              : isIneligible
                ? "Not eligible"
                : isPending
                  ? canResubmit
                    ? "Resubmitting…"
                    : "Applying…"
                  : canResubmit
                    ? "Resubmit Application"
                    : "Apply Now"}
          </Button>
        )}
      </div>
    </div>
  );
}

interface JobDetailModalProps {
  job: PublicJob | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function JobDetailModal({
  job,
  open,
  onOpenChange,
}: JobDetailModalProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  if (!job) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        ref={contentRef}
        className="w-full gap-0 p-0 sm:max-w-xl"
        // Start at the job's title, not at the form below the description.
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          contentRef.current
            ?.querySelector<HTMLElement>("[data-job-title]")
            ?.focus();
        }}
      >
        <SheetTitle className="sr-only">{job.title}</SheetTitle>
        <SheetDescription className="sr-only">
          Job details and application form
        </SheetDescription>
        <JobDetailPanel
          key={job.id}
          job={job}
          isViewCounted
          onClose={() => onOpenChange(false)}
          className="flex-1"
        />
      </SheetContent>
    </Sheet>
  );
}
