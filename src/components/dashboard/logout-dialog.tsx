"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useLogout } from "@/hooks/use-logout";

interface LogoutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Asks before logging out. Used by the top bar and the sidebar. */
export function LogoutDialog({ open, onOpenChange }: LogoutDialogProps) {
  const logout = useLogout();
  const [isPending, setIsPending] = useState(false);

  // Stays pending: logging out ends by leaving for the login page.
  const handleConfirm = () => {
    setIsPending(true);
    logout();
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => !isPending && onOpenChange(next)}
      variant="warning"
      title="Log out of µLearn?"
      description="You'll need to log in again to come back to your dashboard."
      cancelLabel="Stay"
      confirmLabel="Logout"
      isPending={isPending}
      onConfirm={handleConfirm}
    />
  );
}
