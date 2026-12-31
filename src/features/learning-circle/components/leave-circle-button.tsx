/**
 * Leave Circle Button
 *
 * 📍 src/features/learning-circle/components/leave-circle-button.tsx
 *
 * Confirmation dialog for a member leaving a learning circle. Members only —
 * the circle creator/lead must transfer lead or delete the circle instead.
 */

"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useLeaveCircle } from "../hooks";

interface LeaveCircleButtonProps {
  circleId: string;
  circleName: string;
}

export function LeaveCircleButton({
  circleId,
  circleName,
}: LeaveCircleButtonProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { mutate: leaveCircle, isPending } = useLeaveCircle();

  const handleLeave = () => {
    leaveCircle(circleId, {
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
        <LogOut />
        Leave Circle
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        variant="destructive"
        title={`Leave "${circleName}"?`}
        description="You can ask to join again later."
        confirmLabel="Leave"
        cancelLabel="Stay"
        isPending={isPending}
        onConfirm={handleLeave}
      />
    </>
  );
}
