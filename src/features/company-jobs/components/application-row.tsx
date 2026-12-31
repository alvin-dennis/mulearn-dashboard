"use client";

/**
 * ApplicationsTable and ApplicationActions
 *
 * 📍 src/features/company-jobs/components/application-row.tsx
 *
 * The learner's "My Applications" tab and what they can do with each one.
 */

import {
  Briefcase,
  MoreVertical,
  RefreshCcw,
  Star,
  Trash2,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import Table from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { RemoteImage } from "@/components/ui/remote-image";
import { Textarea } from "@/components/ui/textarea";
import { formatShortDate } from "@/lib/datetime";
import type { AppStatus } from "../constants";
import { useResubmitApplication, useWithdrawApplication } from "../hooks";
import type { LearnerApplication } from "../types";
import { ApplicationStatusBadge } from "./application-status-badge";
import { RateCompanyDialog } from "./feedback/rate-company-dialog";

interface ApplicationActionsProps {
  application: LearnerApplication;
}

const COLUMNS = [
  { column: "job", Label: "Job", isSortable: false },
  { column: "type", Label: "Type", isSortable: false },
  { column: "applied", Label: "Applied", isSortable: false },
  { column: "status", Label: "Status", isSortable: false },
  { column: "options", Label: "Options", isSortable: false },
];

/** The learner's applications, one per row. */
export function ApplicationsTable({
  applications,
  isLoading,
  page,
  perPage,
  children,
}: {
  applications: LearnerApplication[];
  isLoading: boolean;
  page: number;
  perPage: number;
  /** The pagination, shown under the rows. */
  children?: ReactNode;
}) {
  return (
    <Table
      // Some applications arrive without an id, so rows go by position.
      rows={applications.map((_, index) => ({ id: String(index) }))}
      isLoading={isLoading}
      page={page}
      perPage={perPage}
      columnOrder={COLUMNS}
      customCellRender={(column, row) => {
        const application = applications[Number(row.id)];
        if (!application) return null;
        const { job } = application;
        switch (column) {
          case "job":
            return (
              <div className="flex items-center gap-3">
                <RemoteImage
                  src={job.company_logo}
                  alt=""
                  width={40}
                  height={40}
                  className="size-10 shrink-0 rounded-xl border border-border object-cover"
                  fallback={
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                      <Briefcase className="size-4" aria-hidden="true" />
                    </span>
                  }
                />
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{job.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {job.company_name}
                  </p>
                </div>
              </div>
            );
          case "type":
            return (
              <span className="capitalize">
                {job.job_type?.replace(/_/g, " ") || "—"}
              </span>
            );
          case "applied":
            return <span>{formatShortDate(application.applied_at)}</span>;
          case "status":
            return (
              <ApplicationStatusBadge
                status={application.status as AppStatus}
              />
            );
          case "options":
            return (
              <ApplicationActions
                key={application.id}
                application={application}
              />
            );
          default:
            return null;
        }
      }}
    >
      <THead columnOrder={COLUMNS} onIconClick={() => {}} action={false} />
      {children}
    </Table>
  );
}

/** Rate, resubmit or withdraw, whichever the application's status allows. */
export function ApplicationActions({ application }: ApplicationActionsProps) {
  const { job } = application;
  // The backend accepts feedback once the application reaches a final outcome.
  const outcome = application.status.toLowerCase();
  const canRateCompany = outcome === "selected" || outcome === "rejected";
  const { mutate: withdraw, isPending: isWithdrawing } =
    useWithdrawApplication();
  const { mutate: resubmit, isPending: isResubmitting } =
    useResubmitApplication();

  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [resubmitOpen, setResubmitOpen] = useState(false);

  const [resumeLink, setResumeLink] = useState(application.resume_link || "");
  const [coverLetter, setCoverLetter] = useState(
    application.cover_letter || "",
  );

  const handleWithdraw = () => {
    withdraw(application.id, {
      onSuccess: () => setWithdrawOpen(false),
    });
  };

  const handleResubmit = () => {
    resubmit(
      {
        appId: application.id,
        payload: {
          resume_link: resumeLink.trim() || undefined,
          cover_letter: coverLetter.trim() || undefined,
        },
      },
      {
        onSuccess: () => setResubmitOpen(false),
      },
    );
  };

  return (
    <>
      <div className="flex items-center gap-2">
        {canRateCompany && (
          <RateCompanyDialog
            interaction="JOB"
            entityId={job.id}
            companyName={job.company_name ?? undefined}
            trigger={
              <Button variant="outline" size="sm" className="h-8 gap-1.5">
                <Star className="h-3.5 w-3.5" aria-hidden="true" />
                Rate company
              </Button>
            }
          />
        )}

        {application.status !== "selected" && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Options for ${job.title}`}
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {(application.status === "rejected" ||
                application.status === "withdrawn") && (
                <DropdownMenuItem
                  onClick={() => setResubmitOpen(true)}
                  className="gap-2"
                >
                  <RefreshCcw className="h-4 w-4" /> Resubmit Application
                </DropdownMenuItem>
              )}
              {application.status !== "withdrawn" && (
                <DropdownMenuItem
                  onClick={() => setWithdrawOpen(true)}
                  className="text-destructive focus:bg-destructive/10 focus:text-destructive gap-2"
                >
                  <Trash2 className="h-4 w-4" /> Withdraw
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Withdraw Dialog */}
      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Withdraw Application</DialogTitle>
            <DialogDescription>
              Are you sure you want to withdraw your application for {job.title}{" "}
              at {job.company_name}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setWithdrawOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleWithdraw}
              disabled={isWithdrawing}
            >
              {isWithdrawing ? "Withdrawing..." : "Withdraw"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Resubmit Dialog */}
      <Dialog open={resubmitOpen} onOpenChange={setResubmitOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Resubmit Application</DialogTitle>
            <DialogDescription>
              Update your application details for {job.title} at{" "}
              {job.company_name}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label
                htmlFor="resubmit-resume-link"
                className="text-sm font-medium"
              >
                Resume Link
              </label>
              <Input
                id="resubmit-resume-link"
                value={resumeLink}
                onChange={(e) => setResumeLink(e.target.value)}
                placeholder="https://drive.google.com/..."
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="resubmit-cover-letter"
                className="text-sm font-medium"
              >
                Cover Letter{" "}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </label>
              <Textarea
                id="resubmit-cover-letter"
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={4}
                placeholder="Address the previous concerns..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setResubmitOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleResubmit}
              disabled={isResubmitting || !resumeLink.trim()}
            >
              {isResubmitting ? "Resubmitting..." : "Resubmit"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
