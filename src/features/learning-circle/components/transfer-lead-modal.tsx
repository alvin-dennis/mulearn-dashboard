/**
 * Transfer Lead Modal
 *
 * 📍 src/features/learning-circle/components/transfer-lead-modal.tsx
 *
 * Hands the lead role to another member.
 */

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCircleMembers, useTransferLead } from "../hooks";

interface TransferLeadModalProps {
  circleId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TransferLeadModal({
  circleId,
  open,
  onOpenChange,
}: TransferLeadModalProps) {
  const { data: members } = useCircleMembers(circleId);
  const transferLead = useTransferLead(circleId);
  const [muid, setMuid] = useState("");

  const candidates = members?.members?.filter((m) => !m.is_leader) ?? [];

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) setMuid("");
    onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Transfer circle lead</DialogTitle>
          <DialogDescription>
            {candidates.length === 0
              ? "There's nobody to transfer to yet. Invite a member first."
              : "The current lead stays in the circle as a member."}
          </DialogDescription>
        </DialogHeader>
        {candidates.length > 0 && (
          <div className="space-y-2">
            <Label htmlFor="new-lead">Choose a new circle lead</Label>
            <Select value={muid} onValueChange={setMuid}>
              <SelectTrigger id="new-lead" className="w-full">
                <SelectValue placeholder="Select a member" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-60">
                {candidates.map((member) => (
                  <SelectItem key={member.id} value={member.muid}>
                    {member.full_name} ·{" "}
                    {(member.ig_karma ?? 0).toLocaleString()} karma
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!muid || transferLead.isPending}
            onClick={() =>
              transferLead.mutate(
                { muid },
                { onSuccess: () => handleOpenChange(false) },
              )
            }
          >
            {transferLead.isPending ? "Transferring…" : "Transfer lead"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
