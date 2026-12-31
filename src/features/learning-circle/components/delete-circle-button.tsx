/**
 * Delete Circle Button
 *
 * 📍 src/features/learning-circle/components/delete-circle-button.tsx
 *
 * Confirmation dialog for deleting a learning circle. Owner only.
 */

"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useDeleteCircle } from "../hooks";

interface DeleteCircleButtonProps {
  circleId: string;
  circleName: string;
}

export function DeleteCircleButton({
  circleId,
  circleName,
}: DeleteCircleButtonProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { mutate: deleteCircle, isPending } = useDeleteCircle();

  const handleDelete = () => {
    deleteCircle(circleId, {
      onSuccess: () => {
        setOpen(false);
        router.push("/dashboard/learning-circle");
      },
    });
  };

  return (
    <>
      <Button
        type="button"
        variant="destructive"
        size="sm"
        onClick={() => setOpen(true)}
      >
        <Trash2 />
        Delete Circle
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        variant="destructive"
        title={`Delete "${circleName}"?`}
        description="All meetings and data associated with this circle will be permanently removed. This can't be undone."
        confirmLabel="Delete Circle"
        isPending={isPending}
        onConfirm={handleDelete}
      />
    </>
  );
}
