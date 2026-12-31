/**
 * Create Circle Modal
 *
 * 📍 src/features/learning-circle/components/create-circle-modal.tsx
 *
 * Modal for creating a new learning circle.
 */

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type ReactNode, useEffect, useState } from "react";
import { type Control, Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getApiResponseError } from "@/hooks/use-get-error";
import { useCircles, useCreateCircle, useUserCircles } from "../hooks";
import {
  type CreateCircleRequest,
  CreateCircleRequestSchema,
} from "../schemas";

interface CreateCircleModalProps {
  interestGroups: Array<{ id: string; name: string }>;
  organizations: Array<{ id: string; title: string }>;
  /** Interest group chosen when the form opens. */
  defaultIgId?: string;
  trigger?: ReactNode;
  onSuccess?: (circleId: string) => void;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-destructive">
      {message}
    </p>
  );
}

interface SelectFieldProps {
  control: Control<CreateCircleRequest>;
  name: "ig" | "org";
  label: string;
  placeholder: string;
  options: { value: string; label: string }[];
}

function SelectField({
  control,
  name,
  label,
  placeholder,
  options,
}: SelectFieldProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="space-y-2">
          <Label htmlFor={`circle-${name}`}>{label}</Label>
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger
              id={`circle-${name}`}
              ref={field.ref}
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid}
              aria-describedby={
                fieldState.error ? `circle-${name}-error` : undefined
              }
              className="w-full"
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent side="bottom" className="max-h-64">
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError
            id={`circle-${name}-error`}
            message={fieldState.error?.message}
          />
        </div>
      )}
    />
  );
}

export function CreateCircleModal({
  interestGroups,
  organizations,
  defaultIgId = "",
  trigger,
  onSuccess,
}: CreateCircleModalProps) {
  const [open, setOpen] = useState(false);
  const { mutate: createCircle, isPending } = useCreateCircle();
  const { data: existingCircles } = useCircles();
  const { data: userCircles } = useUserCircles();

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateCircleRequest>({
    resolver: zodResolver(CreateCircleRequestSchema),
    defaultValues: {
      ig: defaultIgId,
      org: "",
      title: "",
      description: "",
    },
  });

  useEffect(() => {
    if (!open) {
      reset({ ig: defaultIgId, org: "", title: "", description: "" });
    }
  }, [open, reset, defaultIgId]);

  const onSubmit = (data: CreateCircleRequest) => {
    const trimmedTitle = data.title.trim().toLowerCase();

    // Combine circles from public list and user circles list
    const circlesList = [
      ...(existingCircles?.circles ?? []),
      ...(userCircles ?? []),
    ];

    // Validate duplicate circle title case-insensitively
    const isDuplicate = circlesList.some(
      (c) => c.title && c.title.trim().toLowerCase() === trimmedTitle,
    );

    if (isDuplicate) {
      setError("title", {
        type: "manual",
        message: "A learning circle with this name already exists.",
      });
      return;
    }

    createCircle(data, {
      onSuccess: (circleId) => {
        setOpen(false);
        onSuccess?.(circleId);
      },
      onError: (error) => {
        const errMsg = getApiResponseError(error, { fallback: "" });
        setError("title", {
          type: "manual",
          message: errMsg || "A learning circle with this name already exists.",
        });
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || <Button>Create Circle</Button>}
      </DialogTrigger>
      <DialogContent className="flex flex-col sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Learning Circle</DialogTitle>
          <DialogDescription>Start collaborating with others</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <SelectField
            control={control}
            name="ig"
            label="Interest group"
            placeholder="Select an interest group"
            options={interestGroups.map((ig) => ({
              value: ig.id,
              label: ig.name,
            }))}
          />
          <SelectField
            control={control}
            name="org"
            label="Organization"
            placeholder="Select an organization"
            options={organizations.map((org) => ({
              value: org.id,
              label: org.title,
            }))}
          />

          <div className="space-y-2">
            <Label htmlFor="circle-title">Circle Title</Label>
            <Input
              id="circle-title"
              placeholder="e.g., Python Study Group"
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? "circle-title-error" : undefined}
              {...register("title")}
            />
            <FieldError
              id="circle-title-error"
              message={errors.title?.message}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="circle-description">Description</Label>
            <Textarea
              id="circle-description"
              placeholder="Describe what your circle is about..."
              rows={3}
              aria-invalid={!!errors.description}
              aria-describedby={
                errors.description ? "circle-description-error" : undefined
              }
              {...register("description")}
            />
            <FieldError
              id="circle-description-error"
              message={errors.description?.message}
            />
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating…" : "Create Circle"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
