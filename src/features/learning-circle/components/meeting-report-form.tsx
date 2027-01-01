/**
 * Meeting Report Form
 *
 * 📍 src/features/learning-circle/components/meeting-report-form.tsx
 *
 * The lead reads each attendee's report, ticks who took part and writes the
 * meeting report. Owner or Lead only.
 */

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Label } from "@/components/ui/label";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { Textarea } from "@/components/ui/textarea";
import { CardPager, useCardPages } from "@/features/shared";
import {
  useDeleteMeetingReport,
  useMeetingReport,
  useSubmitMeetingReport,
} from "../hooks";
import type { MeetingAttendee, MeetingReportRequest } from "../schemas";
import { MeetingReportRequestSchema } from "../schemas";

const PAGE_SIZE = 8;

interface MeetingReportFormProps {
  meetingId: string;
  attendees: MeetingAttendee[];
}

export function MeetingReportForm({
  meetingId,
  attendees,
}: MeetingReportFormProps) {
  const {
    data: existingReport,
    isLoading,
    error,
    refetch,
  } = useMeetingReport(meetingId);
  const submitReport = useSubmitMeetingReport(meetingId);
  const deleteReport = useDeleteMeetingReport(meetingId);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    watch,
    formState: { errors },
  } = useForm<MeetingReportRequest>({
    resolver: zodResolver(MeetingReportRequestSchema),
    defaultValues: {
      report: "",
      attendees: {},
    },
  });

  const attendeesValue = watch("attendees");
  const joinedAttendees = attendees.filter((attendee) => attendee.is_joined);
  const submittedReportCount = joinedAttendees.filter(
    (attendee) => attendee.is_report_submitted,
  ).length;
  const pendingReportCount = joinedAttendees.length - submittedReportCount;
  const canSubmitFinalReport =
    pendingReportCount === 0 && joinedAttendees.length >= 2;
  const { visible, pager } = useCardPages(joinedAttendees, PAGE_SIZE);

  useEffect(() => {
    if (existingReport) {
      reset({
        report: existingReport.report ?? "",
        attendees: Object.fromEntries(
          existingReport.attendees
            ?.filter((a) => a.report || a.report_link || a.is_lc_approved)
            .map((a) => [a.user_id, a.is_lc_approved ?? false]) ?? [],
        ),
      });
    }
  }, [existingReport, reset]);

  const onSubmit = (data: MeetingReportRequest) => {
    const approvedSubmittedAttendees = Object.fromEntries(
      Object.entries(data.attendees).filter(([userId, approved]) => {
        const attendee = joinedAttendees.find(
          (item) => item.user_id === userId,
        );
        return approved && attendee?.is_report_submitted;
      }),
    );

    if (Object.keys(approvedSubmittedAttendees).length < 2) {
      setError("attendees", {
        type: "manual",
        message: "Select at least 2 attendees who submitted their reports.",
      });
      return;
    }

    submitReport.mutate({
      ...data,
      attendees: approvedSubmittedAttendees,
    });
  };

  if (isLoading) return <Skeleton className="h-80 rounded-2xl" />;

  if (error) {
    return (
      <QueryErrorState
        title="The reports didn't load"
        error={error}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Card className="gap-3 rounded-2xl p-4 shadow-none">
        <div>
          <h2 className="font-bold text-foreground">
            Attendee Reports ({submittedReportCount} of {joinedAttendees.length}
            )
          </h2>
          <p className="text-sm text-muted-foreground">
            {pendingReportCount > 0
              ? `${pendingReportCount} ${pendingReportCount === 1 ? "attendee still needs" : "attendees still need"} to submit before you can send the meeting report.`
              : "Tick the people who took part."}
          </p>
        </div>
        {joinedAttendees.length === 0 ? (
          <StateDisplay
            variant="no-results"
            size="sm"
            title="Nobody joined this meeting"
            description="Reports come from people who joined with the code."
          />
        ) : (
          <ul className="divide-y divide-border rounded-xl border border-border px-3">
            {visible.map((attendee) => {
              const { user_id: userId, full_name: name } = attendee;
              const sent = existingReport?.attendees?.find(
                (item) => item.user_id === userId,
              );
              return (
                <li key={userId} className="flex items-start gap-3 py-3">
                  <Checkbox
                    id={`attendee-${userId}`}
                    className="mt-0.5"
                    checked={attendeesValue[userId] ?? false}
                    disabled={!attendee.is_report_submitted}
                    onCheckedChange={(checked) =>
                      setValue("attendees", {
                        ...attendeesValue,
                        [userId]: checked === true,
                      })
                    }
                  />
                  <div className="min-w-0 flex-1">
                    <Label
                      htmlFor={`attendee-${userId}`}
                      className="font-semibold wrap-anywhere"
                    >
                      {name}
                    </Label>
                    {sent?.report && (
                      <p className="mt-1 text-sm text-muted-foreground wrap-anywhere">
                        {sent.report}
                      </p>
                    )}
                    {sent?.report_link && (
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="mt-2"
                      >
                        <a
                          href={sent.report_link}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ExternalLink />
                          View Report Link
                          <span className="sr-only"> from {name}</span>
                        </a>
                      </Button>
                    )}
                  </div>
                  <Badge
                    variant={
                      attendee.is_report_submitted ? "success" : "warning"
                    }
                  >
                    {attendee.is_report_submitted ? "Submitted" : "Pending"}
                  </Badge>
                </li>
              );
            })}
          </ul>
        )}
        <CardPager label="attendee reports" {...pager} />
        {errors.attendees && (
          <p role="alert" className="text-xs text-destructive">
            {typeof errors.attendees.message === "string"
              ? errors.attendees.message
              : "Select at least 2 attendees who submitted their reports."}
          </p>
        )}
      </Card>

      <Card className="gap-3 rounded-2xl p-4 shadow-none">
        <h2 className="font-bold text-foreground">
          <Label htmlFor="report" className="text-base font-bold">
            Meeting Report
          </Label>
        </h2>
        <Textarea
          id="report"
          placeholder="Describe what was discussed"
          rows={4}
          aria-invalid={!!errors.report}
          {...register("report")}
          className="resize-none"
        />
        {errors.report && (
          <p className="text-xs text-destructive">{errors.report.message}</p>
        )}
        {joinedAttendees.length < 2 && (
          <p className="text-sm text-muted-foreground">
            A meeting report needs at least 2 people who joined.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button
            type="submit"
            disabled={submitReport.isPending || !canSubmitFinalReport}
          >
            {submitReport.isPending
              ? "Submitting…"
              : existingReport?.is_report_submitted
                ? "Update report"
                : "Submit report"}
          </Button>
          {existingReport?.is_report_submitted && (
            <Button
              type="button"
              variant="destructive"
              onClick={() => setIsDeleting(true)}
            >
              Delete report
            </Button>
          )}
        </div>
      </Card>

      <ConfirmDialog
        open={isDeleting}
        onOpenChange={setIsDeleting}
        variant="destructive"
        title="Delete the meeting report?"
        description="The report you submitted for this meeting is removed."
        confirmLabel="Delete report"
        isPending={deleteReport.isPending}
        onConfirm={() =>
          deleteReport.mutate(undefined, {
            onSuccess: () => setIsDeleting(false),
          })
        }
      />
    </form>
  );
}
