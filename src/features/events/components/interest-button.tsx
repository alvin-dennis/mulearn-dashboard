"use client";

import { Heart, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { authStore } from "@/lib/auth";
import { useToggleInterest } from "../hooks";
import type { ViewerInterestStatus } from "../types";

interface InterestButtonProps {
  eventId: string;
  /** Read out after the label, so buttons in a list can be told apart. */
  eventTitle?: string;
  status: ViewerInterestStatus | null;
  count: number;
  disabled?: boolean;
  /** Set when the button sits on a photo, where blue text is unreadable. */
  onPhoto?: boolean;
}

export function InterestButton({
  eventId,
  eventTitle,
  status,
  count,
  disabled,
  onPhoto,
}: InterestButtonProps) {
  const router = useRouter();
  const mutation = useToggleInterest(eventId);
  const isInterested = status === "interested";
  const isLoggedIn = authStore.isAuthenticated();

  const handleClick = () => {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    mutation.mutate(status);
  };

  return (
    <Button
      variant={onPhoto ? "inverted" : "outline"}
      className="w-full"
      disabled={disabled || mutation.isPending}
      onClick={handleClick}
    >
      {mutation.isPending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Heart
          className="size-4"
          fill={isInterested ? "currentColor" : "none"}
        />
      )}
      {isInterested ? `Going · ${count}` : `I'm Going · ${count}`}
      {eventTitle && <span className="sr-only">, {eventTitle}</span>}
    </Button>
  );
}
