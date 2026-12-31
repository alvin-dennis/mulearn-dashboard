/**
 * Meeting Report Form
 *
 * 📍 src/features/learning-circle/components/meeting-report-form.tsx
 *
 * Submit/edit meeting report with attendee checkboxes. Owner or Lead only.
 */

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Check, FileText, Trash2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  useDeleteMeetingReport,
  useMeetingReport,
  useSubmitMeetingReport,
} from "../hooks";
import type { MeetingAttendee, MeetingReportRequest } from "../schemas";
import { MeetingReportRequestSchema } from "../schemas";

// TODO: avatar color palette — no semantic token for multi-color identity; needs design decision
const COLORS = [
  "bg-primary/20 text-primary",
  "bg-success/20 text-success",
  "bg-warning/20 text-warning",
  "bg-destructive/20 text-destructive",
  "bg-brand-blue/20 text-brand-blue",
  "bg-brand-purple/20 text-brand-purple",
];

function getColor(name: string) {
  const hash = name.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return COLORS[hash % COLORS.length];
}

interface MeetingReportFormProps {
  meetingId: string;
  attendees: MeetingAttendee[];
}

export function MeetingReportForm({
  meetingId,
  attendees,
}: MeetingReportFormProps) {
  const { data: existingReport, isLoading } = useMeetingReport(meetingId);
  const submitReport = useSubmitMeetingReport(meetingId);
  const deleteReport = useDeleteMeetingReport(meetingId);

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

  useEffect(() => {
    if (existingReport) {
      reset({
        report: existingReport.report ?? "",
        attendees: Object.fromEntries(
          existingReport.attendees
            ?.filter((a) => a.report || a.report_link || a.is_lc_approved)
            .map((a) => [a.user_id, a.is_lc_approved]) ?? [],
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

  const handleToggleAttendee = (userId: string) => {
    const attendee = joinedAttendees.find((item) => item.user_id === userId);
    if (!attendee?.is_report_submitted) return;

    const current = attendeesValue[userId] ?? false;
    setValue("attendees", { ...attendeesValue, [userId]: !current });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-blue/10">
          <FileText className="h-4 w-4 text-brand-blue" />
        </div>
        <h3 className="text-[15px] font-bold text-foreground">
          Meeting Report
        </h3>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Report text */}
        <div className="space-y-2">
          <Label
            htmlFor="report"
            className="text-xs font-bold uppercase tracking-widest text-muted-foreground"
          >
            Report
          </Label>
          <Textarea
            id="report"
            placeholder="Describe what was discussed..."
            rows={4}
            {...register("report")}
            className="resize-none rounded-xl border-border bg-muted/50 shadow-none transition-colors focus:border-primary/30 focus:bg-card"
          />
          {errors.report && (
            <p className="text-xs font-medium text-destructive">
              {errors.report.message}
            </p>
          )}
        </div>

        {/* Attendee Checkboxes */}
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Attendees
          </Label>
          <div className="flex items-start gap-2 rounded-xl border border-warning/25 bg-warning/10 px-3 py-2.5 text-[12px] leading-relaxed text-foreground">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
            <p>
              Each joined member must submit their own attendee report before
              the organizer can include them in the final meeting report.
              {pendingReportCount > 0
                ? ` ${pendingReportCount} attendee${pendingReportCount === 1 ? "" : "s"} still need to submit.`
                : " All joined attendees have submitted their reports."}
            </p>
          </div>
          <div className="max-h-[240px] overflow-y-auto space-y-1 rounded-xl bg-muted/50 p-3">
            {joinedAttendees.map((attendee) => {
              const isChecked = attendeesValue[attendee.user_id] ?? false;
              const colorClass = getColor(attendee.full_name);
              const canApprove = attendee.is_report_submitted;
              return (
                <label
                  key={attendee.user_id}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                    canApprove
                      ? "cursor-pointer"
                      : "cursor-not-allowed opacity-65"
                  } ${isChecked ? "bg-primary/5" : "hover:bg-card"}`}
                >
                  <div
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition-colors ${
                      isChecked
                        ? "bg-primary text-primary-foreground"
                        : "border-2 border-border bg-card"
                    }`}
                  >
                    {isChecked && <Check className="h-3 w-3" />}
                  </div>
                  <input
                    type="checkbox"
                    checked={isChecked}
                    disabled={!canApprove}
                    onChange={() => handleToggleAttendee(attendee.user_id)}
                    className="sr-only"
                  />
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${colorClass}`}
                  >
                    {attendee.full_name.charAt(0)}
                  </div>
                  <span className="text-[13px] font-semibold text-foreground">
                    {attendee.full_name}
                  </span>
                  <span
                    className={`ml-auto rounded-full px-2 py-1 text-xs font-bold ${
                      canApprove
                        ? "bg-success/10 text-success"
                        : "bg-warning/10 text-warning"
                    }`}
                  >
                    {canApprove ? "Report submitted" : "Report pending"}
                  </span>
                </label>
              );
            })}
            {joinedAttendees.length === 0 && (
              <p className="px-3 py-4 text-center text-[13px] font-medium text-muted-foreground">
                No attendees have joined this meeting yet.
              </p>
            )}
          </div>
          {errors.attendees && (
            <p className="text-xs font-medium text-destructive">
              {typeof errors.attendees.message === "string"
                ? errors.attendees.message
                : "Select at least 2 attendees who submitted their reports."}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 border-t border-border pt-5">
          {existingReport?.is_report_submitted && (
            <Button
              type="button"
              variant="plain-destructive"
              onClick={() => deleteReport.mutate()}
              disabled={deleteReport.isPending}
            >
              {deleteReport.isPending ? (
                <Spinner className="h-4 w-4" />
              ) : (
                <Trash2 />
              )}
              Delete report
            </Button>
          )}
          <Button
            type="submit"
            disabled={submitReport.isPending || !canSubmitFinalReport}
          >
            {submitReport.isPending && <Spinner className="h-4 w-4" />}
            {existingReport?.is_report_submitted
              ? "Update report"
              : "Submit report"}
          </Button>
        </div>
      </form>
    </div>
  );
}
