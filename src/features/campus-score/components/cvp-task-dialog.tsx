"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type FieldPath, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useSaveCvpTask } from "../hooks";
import { getFieldErrors } from "../lib/field-errors";
import { CVP_STATUS_LABELS } from "../lib/labels";
import {
  type CvpTask,
  CvpTaskFormSchema,
  type CvpTaskFormValues,
  type CvpTaskStatus,
} from "../schemas";
import { DatePicker } from "./date-picker";

/** Statuses the API accepts from each one: a task never goes back to draft. */
const NEXT: Record<CvpTaskStatus, CvpTaskStatus[]> = {
  DRAFT: ["DRAFT", "ACTIVE"],
  ACTIVE: ["ACTIVE", "CLOSED"],
  CLOSED: ["CLOSED", "ACTIVE"],
};

const STATUS_HINTS: Record<CvpTaskStatus, string> = {
  DRAFT: "Only reviewers can see it.",
  ACTIVE: "Every campus can see it. It can't go back to draft.",
  CLOSED: "Campuses can't submit for it. You can make it active again.",
};

const FIELDS = [
  { name: "title", label: "Title", wide: true },
  { name: "description", label: "Description", wide: true, rows: 4 },
  {
    name: "deliverables",
    label: "What campuses must hand in",
    wide: true,
    rows: 3,
  },
  { name: "start_date", label: "Start date", isDate: true },
  { name: "end_date", label: "End date", isDate: true },
] as const;

interface CvpTaskDialogProps {
  /** Set when editing. */
  task?: CvpTask;
  onClose: () => void;
}

/** Mounted only while open, so the form always starts from `task`. */
export function CvpTaskDialog({ task, onClose }: CvpTaskDialogProps) {
  const save = useSaveCvpTask(task?.id);
  const form = useForm<CvpTaskFormValues>({
    resolver: zodResolver(CvpTaskFormSchema),
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      deliverables: task?.deliverables ?? "",
      start_date: task?.start_date ?? "",
      end_date: task?.end_date ?? "",
      status: task?.status ?? "DRAFT",
    },
  });

  const startDate = form.watch("start_date");

  const onSubmit = form.handleSubmit((values) =>
    save.mutate(values, {
      onSuccess: onClose,
      onError: (error) => {
        for (const { path, message } of getFieldErrors(error)) {
          // The helper files dates under "details.", as submissions have them.
          const name = path.replace(/^details\./, "");
          form.setError(name as FieldPath<CvpTaskFormValues>, { message });
        }
      },
    }),
  );

  return (
    <Sheet open onOpenChange={(open) => !open && !save.isPending && onClose()}>
      <SheetContent className="max-w-none gap-0 sm:max-w-xl">
        <SheetHeader className="shrink-0 border-b border-border px-6 py-5 pr-14">
          <SheetTitle className="text-lg font-bold">
            {task ? "Edit task" : "New volunteer task"}
          </SheetTitle>
          <SheetDescription>
            An active task is open to every campus between its dates.
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form
            onSubmit={onSubmit}
            className="flex min-h-0 flex-1 flex-col"
            noValidate
          >
            <div className="grid flex-1 content-start items-start gap-4 overflow-y-auto p-6 sm:grid-cols-2">
              {FIELDS.map((f) => (
                <FormField
                  key={f.name}
                  control={form.control}
                  name={f.name}
                  render={({ field }) => (
                    <FormItem
                      className={"wide" in f ? "sm:col-span-2" : undefined}
                    >
                      <FormLabel>{f.label}</FormLabel>
                      <FormControl>
                        {"rows" in f ? (
                          <Textarea rows={f.rows} {...field} />
                        ) : "isDate" in f ? (
                          <DatePicker
                            label={f.label}
                            value={field.value}
                            onChange={field.onChange}
                            min={f.name === "end_date" ? startDate : undefined}
                          />
                        ) : (
                          <Input {...field} />
                        )}
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <fieldset className="space-y-2">
                      <legend className="mb-2 text-sm font-medium">
                        Status
                      </legend>
                      {NEXT[task?.status ?? "DRAFT"].map((status) => (
                        <label
                          key={status}
                          className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-card p-4 has-checked:border-brand-blue has-checked:bg-brand-blue/10 has-focus-visible:ring-2 has-focus-visible:ring-ring"
                        >
                          <input
                            type="radio"
                            name={field.name}
                            value={status}
                            checked={field.value === status}
                            onChange={() => field.onChange(status)}
                            className="mt-1 accent-brand-blue"
                          />
                          <span>
                            <span className="block text-sm font-semibold">
                              {CVP_STATUS_LABELS[status]}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {STATUS_HINTS[status]}
                            </span>
                          </span>
                        </label>
                      ))}
                    </fieldset>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <SheetFooter className="shrink-0 flex-row justify-end border-t border-border px-6 py-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={save.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? "Saving…" : task ? "Save" : "Create"}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
