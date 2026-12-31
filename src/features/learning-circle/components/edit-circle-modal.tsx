/**
 * Edit Circle Modal
 *
 * 📍 src/features/learning-circle/components/edit-circle-modal.tsx
 *
 * Modal for editing an existing learning circle.
 */

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import { useEditCircle } from "../hooks";
import type { LearningCircleDetail } from "../schemas";

const EditCircleFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  description: z
    .string()
    .min(1, "Description is required")
    .max(500, "Description must be 500 characters or less"),
});

type EditCircleFormData = z.infer<typeof EditCircleFormSchema>;

interface EditCircleModalProps {
  circle: LearningCircleDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditCircleModal({
  circle,
  open,
  onOpenChange,
}: EditCircleModalProps) {
  const editCircle = useEditCircle(circle.id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditCircleFormData>({
    resolver: zodResolver(EditCircleFormSchema),
    defaultValues: {
      title: circle.title,
      description: circle.description ?? "",
    },
  });

  // Reset form when circle data changes
  useEffect(() => {
    reset({
      title: circle.title,
      description: circle.description ?? "",
    });
  }, [circle, reset]);

  const onSubmit = async (data: EditCircleFormData) => {
    try {
      await editCircle.mutateAsync(data);
      onOpenChange(false);
    } catch {
      // Handled by useEditCircle's onError toast.
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit circle</DialogTitle>
          <DialogDescription>
            The interest group and organization can't be changed.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="Web Dev Enthusiasts"
              aria-invalid={!!errors.title}
              {...register("title")}
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="circle-ig">Interest Group</Label>
              <Input id="circle-ig" value={circle.ig} disabled />
            </div>
            <div className="space-y-2">
              <Label htmlFor="circle-org">Organization</Label>
              <Input
                id="circle-org"
                value={circle.org || "No organization"}
                disabled
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="What this circle is about"
              rows={4}
              aria-invalid={!!errors.description}
              {...register("description")}
              className="resize-none"
            />
            {errors.description && (
              <p className="text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || editCircle.isPending}
            >
              {editCircle.isPending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
