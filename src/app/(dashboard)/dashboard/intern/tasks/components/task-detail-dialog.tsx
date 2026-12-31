"use client";

import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { StatPanel } from "@/components/ui/stat-panel";
import {
  Facts,
  formatRating,
  formatTeam,
  isAwaitingLead,
  TaskKarmaChip,
  TextBlock,
  type TInternTask,
} from "@/features/intern";
import { formatDays, formatDeadline, formatLevel } from "../lib/task-format";
import { TaskProgressBadge } from "./task-progress-badge";
import { TaskReviewTrail } from "./task-review-trail";
import { TaskStatusControl } from "./task-status-control";

interface TaskDetailDialogProps {
  task: TInternTask | null;
  onClose: () => void;
  onStatusChange: (task: TInternTask, status: TInternTask["status"]) => void;
  onEditSubmission: (task: TInternTask) => void;
  isStatusUpdating?: boolean;
}

export function TaskDetailDialog({
  task,
  onClose,
  onStatusChange,
  onEditSubmission,
  isStatusUpdating = false,
}: TaskDetailDialogProps) {
  if (!task) return null;

  const { appraisal } = task;
  const isWithLead = isAwaitingLead(task);
  const canWork = !task.is_verified && !isWithLead;
  // Sending a task back keeps its first submission time.
  const isSentBack = canWork && !!task.submitted_at;

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="max-w-full gap-0 sm:max-w-xl">
        <SheetHeader className="border-b pr-14">
          <SheetTitle className="font-display text-xl font-bold text-foreground wrap-anywhere">
            {task.title}
          </SheetTitle>
          <SheetDescription className="sr-only">
            Details, submission and review of this task
          </SheetDescription>
          <div className="flex flex-wrap gap-1.5">
            <TaskProgressBadge task={task} />
            <Badge variant="secondary">{task.category}</Badge>
            {task.is_verified && <TaskKarmaChip task={task} />}
          </div>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
          {isSentBack && (
            <div className="space-y-1 rounded-xl bg-warning/10 p-4 text-sm text-foreground">
              <p className="font-semibold">Your Lead sent this back</p>
              {task.remark && (
                <p className="whitespace-pre-wrap wrap-anywhere">
                  {task.remark}
                </p>
              )}
              <p>Fix it and submit again.</p>
            </div>
          )}

          {appraisal && (
            <StatPanel
              label="Appraisal"
              stats={[
                { label: "Karma", value: appraisal.karma.toLocaleString() },
                { label: "Rating", value: formatRating(appraisal.rating) },
                {
                  label: "Complexity",
                  value: formatLevel(appraisal.complexity),
                },
                {
                  label: "Days late",
                  value: String(appraisal.days_late),
                  detail:
                    appraisal.days_late > 0
                      ? appraisal.late_cut > 0
                        ? `${appraisal.late_cut}% taken off`
                        : "Nothing taken off"
                      : undefined,
                },
              ]}
            />
          )}

          <Facts
            items={[
              ["Complexity", formatLevel(task.complexity)],
              [
                "Deadline",
                task.deadline ? formatDeadline(task.deadline) : "None",
              ],
              ...(task.hashtag
                ? ([["Hashtag", task.hashtag]] as [string, string][])
                : []),
              ["Team", formatTeam(task.team)],
              ...(task.created_by_name
                ? ([["Assigned by", task.created_by_name]] as [
                    string,
                    string,
                  ][])
                : []),
              ...(task.days_late > 0
                ? ([["Late by", formatDays(task.days_late)]] as [
                    string,
                    string,
                  ][])
                : []),
            ]}
          />

          <TextBlock
            label="Description"
            text={task.description || "No description provided."}
          />
          <TextBlock label="Done looks like" text={task.acceptance_criteria} />

          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-foreground">
              Submission
            </h3>
            {task.output_link ? (
              <a
                href={task.output_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-1.5 text-sm text-brand-blue underline-offset-4 wrap-anywhere hover:underline"
              >
                <ExternalLink
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-hidden="true"
                />
                {task.output_link}
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : (
              <p className="text-sm text-muted-foreground">
                Nothing submitted yet
              </p>
            )}
          </div>

          {!isSentBack && (
            <TextBlock label="Remark from your Lead" text={task.remark} />
          )}
          <TaskReviewTrail task={task} />

          {canWork && (
            <TaskStatusControl
              task={task}
              onStatusChange={onStatusChange}
              disabled={isStatusUpdating}
            />
          )}
        </div>

        <SheetFooter className="flex-row justify-end border-t">
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
          {canWork && (
            <Button
              type="button"
              onClick={() => onStatusChange(task, "COMPLETED")}
              disabled={isStatusUpdating}
            >
              Submit task
            </Button>
          )}
          {isWithLead && (
            <Button type="button" onClick={() => onEditSubmission(task)}>
              Edit submission
            </Button>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
