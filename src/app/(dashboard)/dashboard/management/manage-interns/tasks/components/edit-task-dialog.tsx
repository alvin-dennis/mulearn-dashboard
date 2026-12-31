"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  ComplexityQuestionnaire,
  getISTDateString,
  HASHTAG_MAX,
  InternDateInput,
  type TManageTask,
} from "@/features/intern";
import {
  ACCEPTANCE_CRITERIA_MAX,
  CategoryInput,
  type TaskForm,
} from "./assign-task-dialog";

interface EditTaskDialogProps {
  editTask: TManageTask | null;
  form: TaskForm;
  categorySuggestions: string[];
  isPending: boolean;
  onClose: () => void;
  onFormChange: (form: TaskForm) => void;
  onSubmit: (e: React.SyntheticEvent) => void;
}

export function EditTaskDialog({
  editTask,
  form,
  categorySuggestions,
  isPending,
  onClose,
  onFormChange,
  onSubmit,
}: EditTaskDialogProps) {
  const isLocked = !!editTask?.is_locked;
  const today = getISTDateString();
  const deadline = editTask?.deadline?.slice(0, 10);
  const isDeadlinePassed = !!deadline && deadline < today;
  // The date picker has no browser "required" check of its own.
  const isDeadlineMissing = !isLocked && !isDeadlinePassed && !form.deadline;
  return (
    <Sheet open={!!editTask} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        className="max-w-full gap-0 sm:max-w-xl"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <SheetHeader className="border-b pr-14">
          <SheetTitle className="text-xl font-semibold">Edit Task</SheetTitle>
          <SheetDescription>
            Update task details. Assignee changes are not supported via edit.
          </SheetDescription>
        </SheetHeader>
        <form
          onSubmit={onSubmit}
          className="flex min-h-0 w-full flex-1 flex-col"
        >
          <div className="min-h-0 w-full min-w-0 flex-1 space-y-5 overflow-y-auto p-4">
            {/* Title */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                required
                maxLength={150}
                value={form.title}
                onChange={(e) =>
                  onFormChange({ ...form, title: e.target.value })
                }
                className="h-10 bg-background/50 border-border/50 font-bold rounded-xl focus-visible:ring-brand-blue"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">
                Description <span className="text-destructive">*</span>
              </Label>
              <Textarea
                required
                value={form.description}
                onChange={(e) =>
                  onFormChange({ ...form, description: e.target.value })
                }
                className="min-h-[140px] max-h-[220px] overflow-y-auto bg-background/50 border-border/50 font-medium resize-none rounded-xl focus-visible:ring-brand-blue"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="edit-task-criteria"
                className="text-xs font-medium text-muted-foreground"
              >
                What does done look like?
              </Label>
              <Textarea
                id="edit-task-criteria"
                maxLength={ACCEPTANCE_CRITERIA_MAX}
                required={!!editTask?.acceptance_criteria}
                disabled={isLocked}
                value={form.acceptance_criteria}
                onChange={(e) =>
                  onFormChange({ ...form, acceptance_criteria: e.target.value })
                }
                className="min-h-[90px] max-h-[180px] overflow-y-auto bg-background/50 border-border/50 font-medium resize-none rounded-xl focus-visible:ring-brand-blue"
              />
            </div>

            {/* Hashtag */}
            <div className="space-y-2">
              <Label
                htmlFor="edit-task-hashtag"
                className="text-xs font-medium text-muted-foreground"
              >
                Hashtag
              </Label>
              <Input
                id="edit-task-hashtag"
                maxLength={HASHTAG_MAX}
                disabled={editTask?.is_verified}
                value={form.hashtag}
                onChange={(e) =>
                  onFormChange({ ...form, hashtag: e.target.value })
                }
                className="h-10 bg-background/50 border-border/50 font-bold rounded-xl focus-visible:ring-brand-blue"
              />
              {editTask?.is_verified && (
                <p className="text-xs text-muted-foreground">
                  The hashtag can't change on a verified task.
                </p>
              )}
            </div>

            {/* Team & Category Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground">
                  Team
                </Label>
                <Input
                  value={form.team}
                  readOnly
                  disabled
                  className="h-10 bg-muted/40 border-border/40 font-medium text-xs cursor-not-allowed select-none rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground">
                  Category <span className="text-destructive">*</span>
                </Label>
                <CategoryInput
                  required
                  value={form.category}
                  suggestions={categorySuggestions}
                  onChange={(v) => onFormChange({ ...form, category: v })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="edit-task-deadline"
                className="text-xs font-medium text-muted-foreground"
              >
                Deadline <span className="text-destructive">*</span>
              </Label>
              <InternDateInput
                id="edit-task-deadline"
                min={isLocked || isDeadlinePassed ? undefined : today}
                disabled={isLocked || isDeadlinePassed}
                value={form.deadline}
                onChange={(value) => onFormChange({ ...form, deadline: value })}
              />
              {isDeadlineMissing && (
                <p role="alert" className="text-xs text-destructive">
                  Pick a deadline to save this task.
                </p>
              )}
              {!isLocked && isDeadlinePassed && (
                <p className="text-xs text-muted-foreground">
                  The deadline has passed, so it can't move. If the intern has a
                  good reason, accept it when you verify the task.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Complexity: {editTask?.complexity}
              </p>
              {isLocked ? (
                <p className="text-xs text-muted-foreground">
                  The deadline, complexity and "done" description can't change
                  after the task was submitted.
                </p>
              ) : (
                <ComplexityQuestionnaire
                  value={form.complexity}
                  onChange={(value) =>
                    onFormChange({ ...form, complexity: value })
                  }
                />
              )}
            </div>
          </div>
          <SheetFooter className="flex-row justify-end border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="font-bold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending || isDeadlineMissing}
              className="font-bold gap-2"
            >
              {isPending ? (
                <>
                  <Spinner className="w-4 h-4" /> Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
