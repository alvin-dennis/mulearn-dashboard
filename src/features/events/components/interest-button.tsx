"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { authStore } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { useToggleInterest } from "../hooks";
import type { ViewerInterestStatus } from "../types";

interface InterestButtonProps {
  eventId: string;
  /** Read out after the label, so buttons in a list can be told apart. */
  eventTitle?: string;
  status: ViewerInterestStatus | null;
  count: number;
  disabled?: boolean;
  /** Set when the button sits on the blue board. */
  onBrand?: boolean;
}

export function InterestButton({
  eventId,
  eventTitle,
  status,
  count,
  disabled,
  onBrand,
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

  const pressedVariant = onBrand ? "inverted" : "default";

  return (
    <Button
      variant={isInterested ? pressedVariant : "outline"}
      className={cn(
        onBrand &&
          !isInterested &&
          "border-on-brand text-on-brand hover:bg-on-brand hover:text-ring",
      )}
      aria-pressed={isInterested}
      disabled={disabled || mutation.isPending}
      onClick={handleClick}
    >
      <Heart
        className="size-4"
        fill={isInterested ? "currentColor" : "none"}
        aria-hidden="true"
      />
      I'm Going · {count.toLocaleString()}
      {eventTitle && <span className="sr-only">, {eventTitle}</span>}
    </Button>
  );
}
