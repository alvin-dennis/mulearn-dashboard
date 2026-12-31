/**
 * Join Meeting Modal
 *
 * 📍 src/features/learning-circle/components/join-meeting-modal.tsx
 *
 * Modal for entering meeting code to join.
 */

"use client";

import { useCallback, useState } from "react";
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
import { useJoinMeeting } from "../hooks";

interface JoinMeetingModalProps {
  meetingId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  defaultCode?: string;
  /** External meeting URL (Google Meet, Zoom, etc.) — opened in a new tab after join */
  meetLink?: string;
}

export function JoinMeetingModal({
  meetingId,
  open,
  onOpenChange,
  onSuccess,
  defaultCode = "",
  meetLink,
}: JoinMeetingModalProps) {
  const [code, setCode] = useState(defaultCode);
  const { mutate: joinMeeting, isPending } = useJoinMeeting();

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (code.length !== 6) return;

      // Open a blank tab synchronously to bypass popup blockers
      let newTab: Window | null = null;
      if (meetLink) {
        newTab = window.open("about:blank", "_blank");
      }

      joinMeeting(
        { meetingId, data: { meet_code: code.toUpperCase() } },
        {
          onSuccess: () => {
            setCode("");
            onOpenChange(false);
            if (newTab && meetLink) {
              newTab.opener = null;
              newTab.location.href = meetLink;
            }
            onSuccess?.();
          },
          onError: () => {
            if (newTab) {
              newTab.close();
            }
          },
        },
      );
    },
    [code, meetingId, joinMeeting, onOpenChange, onSuccess, meetLink],
  );

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (value.length <= 6) {
      setCode(value);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Join Meeting</DialogTitle>
          <DialogDescription>Enter the 6-character code</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">Meeting Code</Label>
            <Input
              id="code"
              value={code}
              onChange={handleCodeChange}
              placeholder="ABC123"
              className="font-semibold tracking-widest uppercase"
              maxLength={6}
              autoComplete="off"
              aria-describedby="code-help"
              autoFocus
            />
            <p id="code-help" className="text-sm text-muted-foreground">
              Get the code from the organizer or scan the QR code they share.
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || code.length !== 6}>
              {isPending ? "Joining…" : "Join Meeting"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
