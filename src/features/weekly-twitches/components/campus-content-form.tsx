"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useId } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { CustomDateTimePicker } from "@/components/ui/custom-datetime-picker";
import { Input } from "@/components/ui/input";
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
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useIsMutations, useSmtMutations } from "../hooks";
import { normalizeZone, ZONE_OPTIONS } from "../lib/zones";
import {
  type CampusContentItem,
  type CampusContentType,
  type CampusContentWrite,
  CampusContentWriteSchema,
} from "../schemas";

const LABELS: Record<CampusContentType, { title: string; noun: string }> = {
  smt: { title: "Salt Mango Tree", noun: "episode" },
  isr: { title: "Inspiration Station Radio", noun: "episode" },
};

interface Props {
  isOpen: boolean;
  onClose: () => void;
  contentType: CampusContentType;
  initialData?: CampusContentItem | null;
}

const DEFAULTS: CampusContentWrite = {
  topic: "",
  campus: "",
  date: "",
  time: "",
  zone: undefined,
  description: "",
  link: "",
};

function toTimeInput(time?: string | null): string {
  if (!time) return "";
  return time.slice(0, 5);
}

export function CampusContentForm({
  isOpen,
  onClose,
  contentType,
  initialData,
}: Props) {
  const formId = useId();
  const smtMutations = useSmtMutations();
  const isMutations = useIsMutations();
  const mutations = contentType === "smt" ? smtMutations : isMutations;
  const { create, update } = mutations;

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CampusContentWrite>({
    resolver: zodResolver(CampusContentWriteSchema),
    defaultValues: DEFAULTS,
  });

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      reset({
        topic: initialData.topic,
        campus: initialData.campus,
        date: initialData.date,
        time: toTimeInput(initialData.time),
        zone: normalizeZone(initialData.zone),
        description: initialData.description ?? "",
        link: initialData.link ?? "",
      });
    } else {
      reset(DEFAULTS);
    }
  }, [isOpen, initialData, reset]);

  const onSubmit = async (values: CampusContentWrite) => {
    if (initialData) {
      await update.mutateAsync({ id: initialData.id, data: values });
    } else {
      await create.mutateAsync(values);
    }
    onClose();
  };

  const isPending = create.isPending || update.isPending || isSubmitting;
  const label = LABELS[contentType];

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="max-w-none gap-0 sm:max-w-xl">
        <SheetHeader className="shrink-0 border-b border-border px-6 py-5 pr-14">
          <SheetTitle className="text-lg">
            {initialData ? `Edit ${label.title}` : `Add ${label.title}`}
          </SheetTitle>
          <SheetDescription>
            Shown to everyone on the Weekly Twitches page.
          </SheetDescription>
        </SheetHeader>

        <form
          id={formId}
          onSubmit={handleSubmit(onSubmit)}
          className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5"
        >
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              Topic <span className="text-destructive">*</span>
            </p>
            <Input
              className="rounded-xl border-border bg-background"
              placeholder="e.g. Building Sustainable Startups"
              {...register("topic")}
            />
            {errors.topic && (
              <p className="text-xs text-destructive">{errors.topic.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                Campus <span className="text-destructive">*</span>
              </p>
              <Input
                className="rounded-xl border-border bg-background"
                placeholder="e.g. NIT Calicut"
                {...register("campus")}
              />
              {errors.campus && (
                <p className="text-xs text-destructive">
                  {errors.campus.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">Zone</p>
              <Controller
                control={control}
                name="zone"
                render={({ field }) => (
                  <Select
                    value={field.value ?? "none"}
                    onValueChange={(v) =>
                      field.onChange(v === "none" ? undefined : v)
                    }
                  >
                    <SelectTrigger className="rounded-xl border-border bg-background">
                      <SelectValue placeholder="Select zone" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No zone</SelectItem>
                      {ZONE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                Date <span className="text-destructive">*</span>
              </p>
              {/* The API takes a plain YYYY-MM-DD date. */}
              <Controller
                control={control}
                name="date"
                render={({ field }) => (
                  <CustomDateTimePicker
                    hideTime
                    value={field.value}
                    onChange={(value) => field.onChange(value.slice(0, 10))}
                    aria-label="Date"
                    aria-invalid={!!errors.date}
                  />
                )}
              />
              {errors.date && (
                <p className="text-xs text-destructive">
                  {errors.date.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                Time <span className="text-destructive">*</span>
              </p>
              <Input
                type="time"
                className="rounded-xl border-border bg-background"
                {...register("time")}
              />
              {errors.time && (
                <p className="text-xs text-destructive">
                  {errors.time.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              Description <span className="text-destructive">*</span>
            </p>
            <Textarea
              className="rounded-xl border-border bg-background"
              placeholder="Episode description..."
              rows={3}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              Streaming Link <span className="text-destructive">*</span>
            </p>
            <Input
              className="rounded-xl border-border bg-background"
              placeholder="https://youtube.com/live/..."
              {...register("link")}
            />
            {errors.link && (
              <p className="text-xs text-destructive">{errors.link.message}</p>
            )}
          </div>
        </form>

        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-border px-6 py-4">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" form={formId} disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initialData ? "Save Changes" : `Create ${label.noun}`}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
