"use client";

import { AlertTriangle, CheckCircle2, CircleHelp, Trash2 } from "lucide-react";
import { Button } from "./button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./dialog";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => void;
  isPending?: boolean;
  /**
   * What confirming does. Required, so nothing looks like a delete by accident:
   * "destructive" removes something for good, "warning" is serious but can be
   * undone, "default" is harmless, "success" approves something.
   */
  variant: "destructive" | "warning" | "default" | "success";
  confirmLabel?: string;
  cancelLabel?: string;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  isPending = false,
  variant,
  confirmLabel,
  cancelLabel,
}: ConfirmDialogProps) {
  const isDestructive = variant === "destructive";
  const isWarning = variant === "warning";

  const getIcon = () => {
    if (isDestructive) return <Trash2 className="h-5 w-5" />;
    if (isWarning) return <AlertTriangle className="h-5 w-5" />;
    if (variant === "success") return <CheckCircle2 className="h-5 w-5" />;
    return <CircleHelp className="h-5 w-5" />;
  };

  const getIconContainerStyles = () => {
    if (isDestructive) return "bg-destructive/10 text-destructive";
    if (isWarning) return "bg-warning/10 text-warning";
    if (variant === "success") return "bg-success/10 text-success";
    return "bg-brand-blue/10 text-brand-blue";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="confirm-dialog">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${getIconContainerStyles()}`}
            >
              {getIcon()}
            </div>
            <DialogTitle>{title}</DialogTitle>
          </div>
          <DialogDescription className="pt-1">{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            data-testid="confirm-dialog-cancel"
          >
            {cancelLabel ?? "Cancel"}
          </Button>
          <Button
            type="button"
            variant={isDestructive ? "destructive" : "default"}
            onClick={onConfirm}
            disabled={isPending}
            data-testid="confirm-dialog-confirm"
          >
            {isPending
              ? "Processing..."
              : (confirmLabel ?? (isDestructive ? "Delete" : "Confirm"))}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
