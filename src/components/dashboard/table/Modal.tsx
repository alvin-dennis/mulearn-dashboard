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
import { getApiResponseError } from "@/hooks/use-get-error";

interface ModalProps {
  setIsOpen: (isOpen: boolean) => void;
  id: string | number | boolean;
  heading?: string;
  content?: string;
  /** The record being acted on, so people can check it is the right one. */
  itemName?: string;
  click?: (id: string | number | boolean) => Promise<void> | void;
  type?: string;
  isOpen: boolean;
}

const Modal = ({
  setIsOpen,
  id,
  heading,
  content,
  itemName,
  click,
  type,
  isOpen,
}: ModalProps) => {
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleOpenChange = (open: boolean) => {
    if (isPending) return;
    setErrorMessage(null);
    setIsOpen(open);
  };

  const handleConfirm = async () => {
    setIsPending(true);
    setErrorMessage(null);
    try {
      await click?.(id);
      setIsOpen(false);
    } catch (error) {
      setErrorMessage(
        getApiResponseError(error, {
          fallback: "That didn't work. Try again.",
        }),
      );
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="rounded-2xl">
        <DialogHeader>
          <DialogTitle>{heading}</DialogTitle>
          <DialogDescription>{content}</DialogDescription>
        </DialogHeader>
        {itemName && (
          <p className="break-words rounded-xl bg-muted px-4 py-3 text-sm font-semibold text-foreground">
            {itemName}
          </p>
        )}
        {errorMessage && (
          <p role="alert" className="text-sm text-destructive">
            {errorMessage}
          </p>
        )}
        <DialogFooter className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant={type === "error" ? "destructive" : "default"}
            onClick={handleConfirm}
            disabled={isPending}
          >
            {isPending
              ? "Processing..."
              : type === "error"
                ? "Delete"
                : "Confirm"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default Modal;
