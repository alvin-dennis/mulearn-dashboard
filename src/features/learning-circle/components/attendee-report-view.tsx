/**
 * Attendee Report View
 *
 * 📍 src/features/learning-circle/components/attendee-report-view.tsx
 *
 * Lets joined attendees submit and view their own meeting report.
 */

"use client";

import { ExternalLink } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAttendeeReport, useSubmitAttendeeReport } from "../hooks";

interface AttendeeReportViewProps {
  meetingId: string;
  /** They RSVP'd but never joined, so there is nothing to report. */
  isLocked: boolean;
  /** What the organiser asked for, when they did. */
  instructions?: string | null;
}

export function AttendeeReportView({
  meetingId,
  isLocked,
  instructions,
}: AttendeeReportViewProps) {
  const { data: report, isLoading } = useAttendeeReport(
    isLocked ? "" : meetingId,
  );
  const submitReport = useSubmitAttendeeReport(meetingId);
  const [isOpen, setIsOpen] = useState(false);
  const [reportText, setReportText] = useState("");
  const [reportLink, setReportLink] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedReport = reportText.trim();
    const trimmedLink = reportLink.trim();

    if (!trimmedReport && !trimmedLink) {
      setFormError("Add a short report or paste a report link.");
      return;
    }

    setFormError(null);
    submitReport.mutate(
      {
        report: trimmedReport || undefined,
        report_link: trimmedLink || undefined,
      },
      { onSuccess: () => setIsOpen(false) },
    );
  };

  if (isLoading) return <Skeleton className="h-32 rounded-2xl" />;

  return (
    <Card className="gap-3 rounded-2xl p-4 shadow-none">
      <h2 className="font-bold text-foreground">Your report</h2>
      {isLocked ? (
        <p className="text-sm text-muted-foreground">
          You RSVP'd but didn't join with the meeting code. Only people who
          joined can submit a report.
        </p>
      ) : report ? (
        <>
          <p className="text-sm whitespace-pre-line text-foreground wrap-anywhere">
            {report.report ||
              (report.report_link
                ? "You shared a link."
                : "Submitted without any details.")}
          </p>
          {report.report_link && (
            <div>
              <Button asChild variant="outline" size="sm">
                <a
                  href={report.report_link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink />
                  View Report Link
                </a>
              </Button>
            </div>
          )}
        </>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Submit yours first. The lead can only include you in the meeting
            report after that.
          </p>
          <div>
            <Button type="button" onClick={() => setIsOpen(true)}>
              Write your report
            </Button>
          </div>
        </>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Attendee Report</DialogTitle>
            <DialogDescription>
              {instructions || "Write a few lines, share a link, or both."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="attendee-report">
                Share what you learned or contributed
              </Label>
              <Textarea
                id="attendee-report"
                value={reportText}
                onChange={(event) => setReportText(event.target.value)}
                rows={4}
                className="resize-none"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="attendee-report-link">
                Report Link (optional)
              </Label>
              <Input
                id="attendee-report-link"
                type="url"
                value={reportLink}
                onChange={(event) => setReportLink(event.target.value)}
                placeholder="https://"
              />
            </div>
            {formError && (
              <p role="alert" className="text-xs text-destructive">
                {formError}
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitReport.isPending}>
                {submitReport.isPending
                  ? "Submitting…"
                  : "Submit Attendee Report"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
