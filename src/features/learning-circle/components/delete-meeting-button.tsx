/**
 * Delete Meeting Button
 *
 * 📍 src/features/learning-circle/components/delete-meeting-button.tsx
 *
 * Confirmation dialog for deleting a learning circle meeting.
 * Visible only to the meeting creator, circle lead, or circle owner.
 */

"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useDeleteMeeting } from "../hooks";

interface DeleteMeetingButtonProps {
  meetingId: string;
  meetingTitle: string;
  circleId: string;
  /** When true, shows an extra callout warning that only this occurrence will be deleted. */
  isRecurring?: boolean;
}

export function DeleteMeetingButton({
  meetingId,
  meetingTitle,
  circleId,
  isRecurring = false,
}: DeleteMeetingButtonProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { mutate: deleteMeeting, isPending } = useDeleteMeeting();

  const handleDelete = () => {
    deleteMeeting(meetingId, {
      onSuccess: () => {
        setOpen(false);
        router.push(`/dashboard/learning-circle/${circleId}`);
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
        Delete meeting
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        variant="destructive"
        title="Delete this meeting?"
        description={`"${meetingTitle}" and its attendee and RSVP records are removed.${isRecurring ? " Only this occurrence is deleted; the rest of the series stays." : ""} This can't be undone.`}
        confirmLabel="Delete meeting"
        isPending={isPending}
        onConfirm={handleDelete}
      />
    </>
  );
}
