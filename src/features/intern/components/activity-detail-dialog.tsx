"use client";

import { type ReactNode, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  useEditMonthlyReview,
  useEditTimesheet,
  useMonthlyReviewPrefill,
} from "../hooks/use-intern";
import {
  MONTHLY_REVIEW_FIELD_MAX,
  MONTHLY_REVIEW_TEXT_MAX,
} from "../schemas/intern-form-schema";
import type {
  TInternTask,
  TMonthlyReview,
  TMonthlyReviewPayload,
  TMonthlyReviewStatus,
  TTimesheet,
  TTimesheetUpdatePayload,
} from "../types";
import {
  formatDateOnly,
  formatDateWithTime,
  formatReviewMonth,
  formatTaskStatus,
  isTimesheetEditable,
} from "../utils/intern-helpers";
import { Facts, TextBlock } from "./detail-parts";
import { TaskKarmaChip, TaskStateBadge } from "./task-state-badge";
import {
  AppraisalResult,
  TaskSubmissionSummary,
} from "./task-submission-summary";

export type UnifiedActivity = {
  id: string;
  type: "timesheet" | "monthly_review" | "completed_task";
  title: string;
  description: string;
  dateStr: string;
  rawDate: Date;
  status:
    | "SUBMITTED"
    | TMonthlyReviewStatus
    | "MISSING"
    | "CANCELLED"
    | "COMPLETED";
  karma: number | null;
  raw: TTimesheet | TMonthlyReview | TInternTask;
};

/** Maps a monthly review onto the shared activity row. */
export function monthlyReviewToActivity(
  review: TMonthlyReview,
): UnifiedActivity {
  return {
    id: review.id,
    type: "monthly_review",
    title: `Monthly Review - ${formatReviewMonth(review)}`,
    description: review.monthly_review || "",
    dateStr: formatDateWithTime(review.created_at),
    rawDate: new Date(review.created_at),
    status: review.status,
    karma: null,
    raw: review,
  };
}

/** Maps a timesheet onto the shared activity row used by logs and dialogs. */
export function timesheetToActivity(ts: TTimesheet): UnifiedActivity {
  return {
    id: ts.id,
    type: "timesheet",
    title: `Daily Timesheet · ${formatDateOnly(ts.entry_date)}`,
    description: ts.description || "",
    dateStr: formatDateWithTime(ts.created_at),
    rawDate: new Date(ts.created_at),
    status: "SUBMITTED",
    karma: null,
    raw: ts,
  };
}

/** Tasks have more states than their `status`, so they get their own badge. */
export function getActivityBadge(activity: UnifiedActivity) {
  return activity.type === "completed_task" ? (
    <TaskStateBadge task={activity.raw as TInternTask} />
  ) : (
    getActivityStatusBadge(activity.status)
  );
}

const SOFT_RED =
  "border-destructive/20 bg-destructive/10 text-destructive shadow-none hover:bg-destructive/10";

export function getActivityStatusBadge(status: string) {
  switch (status) {
    case "SUBMITTED":
      return <Badge variant="success">Submitted</Badge>;
    case "MISSING":
      return <Badge className={SOFT_RED}>Missing</Badge>;
    case "APPROVED":
      return <Badge variant="success">Approved</Badge>;
    case "PENDING":
      return <Badge variant="warning">Pending</Badge>;
    case "REJECTED":
      return <Badge className={SOFT_RED}>Rejected</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

/** Task name with its status on the right. */
function TaskLine({
  children,
  status,
}: {
  children: ReactNode;
  status: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm">
      <span className="min-w-0 font-medium text-foreground wrap-anywhere">
        {children}
      </span>
      <span className="shrink-0 text-xs font-semibold text-brand-blue">
        {formatTaskStatus(status)}
      </span>
    </div>
  );
}

const LIST_CLASS =
  "divide-y divide-border rounded-xl border border-border px-4 *:py-3";

function TextField({
  id,
  label,
  value,
  onChange,
  maxLength,
  rows = 2,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  rows?: number;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={maxLength}
        rows={rows}
      />
    </div>
  );
}

function TaskView({ task }: { task: TInternTask }) {
  return (
    <>
      <Facts
        items={[
          ["Category", task.category || "—"],
          ["Complexity", task.complexity || "—"],
          ["Karma", <TaskKarmaChip key="karma" task={task} />],
        ]}
      />
      <TextBlock label="Task Description" text={task.description} />
      <TaskSubmissionSummary task={task} />
      {task.appraisal && <AppraisalResult appraisal={task.appraisal} />}
    </>
  );
}

interface ActivityDetailDialogProps {
  selectedItem: UnifiedActivity | null;
  onClose: () => void;
}

export function ActivityDetailDialog({
  selectedItem,
  onClose,
}: ActivityDetailDialogProps) {
  const [isEditMode, setIsEditMode] = useState(false);

  // Form states for Timesheet
  const [tsHours, setTsHours] = useState("");
  const [tsDescription, setTsDescription] = useState("");
  const [tsBlockers, setTsBlockers] = useState("");
  const [tsEndOfDayNote, setTsEndOfDayNote] = useState("");
  const [tsEditReason, setTsEditReason] = useState("");

  // Form states for Monthly Review
  const [mrReview, setMrReview] = useState("");
  const [mrRating, setMrRating] = useState("");
  const [mrLearnings, setMrLearnings] = useState("");
  const [mrChallenges, setMrChallenges] = useState("");
  const [mrNextPlan, setMrNextPlan] = useState("");
  const [mrBlockers, setMrBlockers] = useState("");
  const [mrSuggestions, setMrSuggestions] = useState("");

  const resetForm = () => {
    if (selectedItem) {
      setIsEditMode(false);
      if (selectedItem.type === "timesheet") {
        const ts = selectedItem.raw as TTimesheet;
        setTsHours(ts.hours || "0");
        setTsDescription(ts.description || "");
        setTsBlockers(ts.blockers || "");
        setTsEndOfDayNote(ts.end_of_day_note || "");
        setTsEditReason("");
      } else if (selectedItem.type === "monthly_review") {
        const mr = selectedItem.raw as TMonthlyReview;
        setMrReview(mr.monthly_review || "");
        setMrRating(
          mr.task_remarks?.rating ? String(mr.task_remarks.rating) : "",
        );
        setMrLearnings(mr.task_remarks?.learnings || "");
        setMrChallenges(mr.task_remarks?.challenges_faced || "");
        setMrNextPlan(mr.task_remarks?.next_month_plan || "");
        setMrBlockers(mr.blockers || "");
        setMrSuggestions(mr.suggestions || "");
      }
    }
  };

  // Reset only when the item changes.
  useEffect(resetForm, [selectedItem]);

  const editTimesheetMutation = useEditTimesheet();
  const editMonthlyReviewMutation = useEditMonthlyReview();

  const selectedMonthlyReview =
    selectedItem?.type === "monthly_review"
      ? (selectedItem.raw as TMonthlyReview)
      : null;
  const { data: monthlyPrefill } = useMonthlyReviewPrefill({
    enabled: !!selectedMonthlyReview,
  });
  // Editable only while PENDING and its own window is still open.
  const canEditMonthlyReview =
    !!selectedMonthlyReview &&
    selectedMonthlyReview.status === "PENDING" &&
    !!monthlyPrefill?.window_open &&
    monthlyPrefill.year === selectedMonthlyReview.year &&
    monthlyPrefill.month === selectedMonthlyReview.month;
  const isEditingReview = canEditMonthlyReview && isEditMode;
  const monthlyEditError = !selectedMonthlyReview
    ? null
    : ![mrReview, mrLearnings, mrChallenges, mrNextPlan].some((v) => v.trim())
      ? "Write your monthly review, or fill in learnings, challenges faced or next month's plan."
      : null;

  const handleSaveChanges = () => {
    if (!selectedItem) return;

    if (selectedItem.type === "timesheet") {
      const payload: TTimesheetUpdatePayload = {
        hours: Number(tsHours),
        description: tsDescription.trim(),
        blockers: tsBlockers.trim() || null,
        end_of_day_note: tsEndOfDayNote.trim() || null,
        edit_reason: tsEditReason.trim(),
      };
      editTimesheetMutation.mutate(
        { id: selectedItem.id, payload },
        { onSuccess: () => onClose() },
      );
    } else if (selectedItem.type === "monthly_review") {
      const payload: TMonthlyReviewPayload = {
        monthly_review: mrReview.trim() || null,
        rating: mrRating ? Number(mrRating) : null,
        learnings: mrLearnings.trim() || null,
        challenges_faced: mrChallenges.trim() || null,
        next_month_plan: mrNextPlan.trim() || null,
        blockers: mrBlockers.trim() || null,
        suggestions: mrSuggestions.trim() || null,
      };
      editMonthlyReviewMutation.mutate(
        { id: selectedItem.id, payload },
        { onSuccess: () => onClose() },
      );
    }
  };

  const isMonthlyType = selectedItem?.type === "monthly_review";

  const selectedTimesheet =
    selectedItem?.type === "timesheet"
      ? (selectedItem.raw as TTimesheet)
      : null;
  const canEditTimesheet = selectedTimesheet
    ? isTimesheetEditable(selectedTimesheet)
    : false;
  const canEdit =
    selectedItem?.type === "timesheet"
      ? canEditTimesheet
      : canEditMonthlyReview;
  const isEditingTimesheet = canEditTimesheet && isEditMode;

  const tsHoursNum = Number(tsHours);
  const timesheetEditError =
    selectedItem?.type !== "timesheet"
      ? null
      : !tsEditReason.trim()
        ? "Edit reason is required."
        : tsEditReason.trim().length > 300
          ? "Edit reason must be 300 characters or fewer."
          : !(tsHoursNum > 0 && tsHoursNum <= 24)
            ? "Hours must be greater than 0 and at most 24."
            : tsDescription.trim().length < 30
              ? "Description must be at least 30 characters."
              : null;
  const saveError = isMonthlyType ? monthlyEditError : timesheetEditError;
  const isSaving =
    editTimesheetMutation.isPending || editMonthlyReviewMutation.isPending;

  const renderTimesheet = (ts: TTimesheet) => (
    <>
      <Facts
        items={[
          ["Entry Date", formatDateOnly(ts.entry_date)],
          ...(isEditingTimesheet
            ? []
            : ([["Hours Worked", Number(ts.hours) || ts.hours]] as [
                string,
                ReactNode,
              ][])),
          ...(ts.team
            ? ([
                [
                  "Team",
                  `${ts.team.name}${ts.is_current_team === false ? " (previous team)" : ""}`,
                ],
              ] as [string, ReactNode][])
            : []),
        ]}
      />

      {ts.task && ts.task.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-foreground">
            Task Updates
          </h3>
          <ul className={LIST_CLASS}>
            {ts.task.map((t) => (
              <li key={t.task_id}>
                <TaskLine status={t.status}>{t.title}</TaskLine>
                {t.remark && (
                  <p className="mt-1 text-sm text-muted-foreground wrap-anywhere">
                    {t.remark}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {isEditingTimesheet ? (
        <>
          <div className="space-y-2">
            <Label htmlFor="ts-hours">Hours Worked</Label>
            <Input
              id="ts-hours"
              type="number"
              step="0.25"
              min="0.25"
              max="24"
              value={tsHours}
              onChange={(e) => setTsHours(e.target.value)}
            />
          </div>
          <TextField
            id="ts-description"
            label="Work Description"
            value={tsDescription}
            onChange={setTsDescription}
            maxLength={2000}
            rows={4}
          />
          <TextField
            id="ts-blockers"
            label="Blockers"
            value={tsBlockers}
            onChange={setTsBlockers}
            maxLength={1000}
          />
          <TextField
            id="ts-end-note"
            label="End of Day Note"
            value={tsEndOfDayNote}
            onChange={setTsEndOfDayNote}
            maxLength={1000}
            rows={3}
          />
        </>
      ) : (
        <>
          <TextBlock label="Work Description" text={ts.description} />
          <TextBlock label="Blockers" text={ts.blockers || "None"} />
          <TextBlock label="End of Day Note" text={ts.end_of_day_note} />
          <TextBlock label="Last edit reason" text={ts.edit_reason} />
        </>
      )}

      <TextBlock
        label="Review note"
        text={ts.review_note}
        detail={ts.reviewed_by?.full_name}
      />

      {!canEditTimesheet && (
        <p className="text-sm text-muted-foreground">
          The edit window for this timesheet has closed.
        </p>
      )}

      {isEditMode && (
        <div className="space-y-2">
          <Label htmlFor="ts-edit-reason">Edit Reason (Mandatory)</Label>
          <Input
            id="ts-edit-reason"
            placeholder="e.g. Corrected description and hours"
            value={tsEditReason}
            maxLength={300}
            onChange={(e) => setTsEditReason(e.target.value)}
          />
          {timesheetEditError && (
            <p role="status" className="text-sm text-destructive">
              {timesheetEditError}
            </p>
          )}
        </div>
      )}
    </>
  );

  const renderReview = (review: TMonthlyReview) => {
    const remarks = review.task_remarks;
    return (
      <>
        <Facts
          items={[
            [
              "Period",
              `${formatDateOnly(review.period_start)} – ${formatDateOnly(review.period_end)}`,
            ],
            ["Leave Days", review.leave_days],
            ...(isEditingReview
              ? []
              : ([
                  [
                    "Monthly Rating",
                    remarks?.rating ? `${remarks.rating} / 5` : "Not rated",
                  ],
                ] as [string, ReactNode][])),
          ]}
        />

        <TextBlock
          label="Review note"
          text={review.review_note}
          detail={
            review.reviewed_at &&
            `Reviewed ${formatDateWithTime(review.reviewed_at)}`
          }
        />

        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-foreground">
            Tasks Completed
          </h3>
          {review.tasks_completed.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No completed tasks this month.
            </p>
          ) : (
            <ul className={LIST_CLASS}>
              {review.tasks_completed.map((t) => (
                <li key={t.task_id}>
                  <TaskLine status={t.final_status}>
                    {t.output_link ? (
                      <a
                        href={t.output_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-blue underline-offset-4 hover:underline"
                      >
                        {t.title}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      t.title
                    )}
                  </TaskLine>
                </li>
              ))}
            </ul>
          )}
        </div>

        {isEditingReview ? (
          <>
            <div className="space-y-2">
              <Label htmlFor="mr-rating">Monthly Rating</Label>
              <Select value={mrRating} onValueChange={setMrRating}>
                <SelectTrigger id="mr-rating" className="w-full">
                  <SelectValue placeholder="Not rated" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n} / 5
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <TextField
              id="mr-learnings"
              label="Learnings"
              value={mrLearnings}
              onChange={setMrLearnings}
              maxLength={MONTHLY_REVIEW_FIELD_MAX}
            />
            <TextField
              id="mr-challenges"
              label="Challenges Faced"
              value={mrChallenges}
              onChange={setMrChallenges}
              maxLength={MONTHLY_REVIEW_FIELD_MAX}
            />
            <TextField
              id="mr-next-plan"
              label="Next Month's Plan"
              value={mrNextPlan}
              onChange={setMrNextPlan}
              maxLength={MONTHLY_REVIEW_FIELD_MAX}
            />
            <TextField
              id="mr-review"
              label="Monthly Review"
              value={mrReview}
              onChange={setMrReview}
              maxLength={MONTHLY_REVIEW_TEXT_MAX}
              rows={4}
            />
            <TextField
              id="mr-blockers"
              label="Blockers"
              value={mrBlockers}
              onChange={setMrBlockers}
              maxLength={MONTHLY_REVIEW_FIELD_MAX}
            />
            <TextField
              id="mr-suggestions"
              label="Suggestions"
              value={mrSuggestions}
              onChange={setMrSuggestions}
              maxLength={MONTHLY_REVIEW_FIELD_MAX}
            />
            {monthlyEditError && (
              <p role="status" className="text-sm text-destructive">
                {monthlyEditError}
              </p>
            )}
          </>
        ) : (
          <>
            <TextBlock label="Learnings" text={remarks?.learnings} />
            <TextBlock
              label="Challenges Faced"
              text={remarks?.challenges_faced}
            />
            <TextBlock
              label="Next Month's Plan"
              text={remarks?.next_month_plan}
            />
            <TextBlock label="Monthly Review" text={review.monthly_review} />
            <TextBlock label="Blockers" text={review.blockers} />
            <TextBlock label="Suggestions" text={review.suggestions} />
          </>
        )}

        {!canEditMonthlyReview && review.status === "PENDING" && (
          <p className="text-sm text-muted-foreground">
            The submission window for this review has closed.
          </p>
        )}
      </>
    );
  };

  return (
    <Sheet open={!!selectedItem} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="max-w-full gap-0 sm:max-w-xl">
        {selectedItem && (
          <>
            <SheetHeader className="border-b pr-14">
              <SheetTitle className="font-display text-xl font-bold text-foreground wrap-anywhere">
                {selectedTimesheet
                  ? "Daily Timesheet"
                  : selectedMonthlyReview
                    ? `Monthly Review · ${formatReviewMonth(selectedMonthlyReview)}`
                    : (selectedItem.raw as TInternTask).title}
              </SheetTitle>
              <SheetDescription>
                {selectedItem.type === "completed_task"
                  ? "Completed on"
                  : "Submitted on"}{" "}
                {selectedItem.dateStr}
              </SheetDescription>
              <div>{getActivityBadge(selectedItem)}</div>
            </SheetHeader>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
              {selectedTimesheet && renderTimesheet(selectedTimesheet)}
              {selectedMonthlyReview && renderReview(selectedMonthlyReview)}
              {selectedItem.type === "completed_task" && (
                <TaskView task={selectedItem.raw as TInternTask} />
              )}
            </div>

            <SheetFooter className="flex-row justify-end border-t">
              {isEditMode ? (
                <>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Cancel
                  </Button>
                  {canEdit && (
                    <Button
                      type="button"
                      onClick={handleSaveChanges}
                      disabled={!!saveError || isSaving}
                    >
                      {isSaving ? "Saving…" : "Save Changes"}
                    </Button>
                  )}
                </>
              ) : (
                <>
                  <Button type="button" variant="outline" onClick={onClose}>
                    Close
                  </Button>
                  {canEdit && (
                    <Button type="button" onClick={() => setIsEditMode(true)}>
                      Edit Submission
                    </Button>
                  )}
                </>
              )}
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
