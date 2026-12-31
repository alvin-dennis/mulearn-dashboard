/**
 * Circle Parts
 *
 * 📍 src/features/learning-circle/components/circle-parts.tsx
 *
 * Pieces a circle's card and its table row share.
 */

"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { RemoteImage } from "@/components/ui/remote-image";
import { useIsCirclePendingJoin, useJoinCircle } from "../hooks";
import type { LearningCircle } from "../schemas";

const MAX_AVATARS = 3;

/** A few member photos and the member count. */
export function CircleMembers({ circle }: { circle: LearningCircle }) {
  const count = circle.total_members || circle.attendees?.length || 0;
  const members = circle.member_info ?? [];

  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      {members.length > 0 && (
        <div className="flex shrink-0 -space-x-2" aria-hidden="true">
          {members.slice(0, MAX_AVATARS).map((member) => (
            <div
              key={member.id}
              className="relative flex size-7 items-center justify-center overflow-hidden rounded-full border-2 border-card bg-muted text-xs font-semibold text-muted-foreground"
            >
              <RemoteImage
                src={member.profile_pic}
                alt=""
                fill
                sizes="28px"
                className="object-cover"
                fallback={member.full_name.charAt(0).toUpperCase()}
              />
            </div>
          ))}
        </div>
      )}
      <span>
        {count.toLocaleString()} {count === 1 ? "member" : "members"}
      </span>
    </div>
  );
}

interface CircleActionProps {
  circle: LearningCircle;
  /**
   * Never offer Join, whatever the circle's `is_joined` / `is_creator` say.
   * For lists that only hold the user's own circles: that endpoint doesn't
   * reliably send those flags.
   */
  hideJoin?: boolean;
}

/** The user's place in a circle. */
export function useCircleMembership({
  circle,
  hideJoin = false,
}: CircleActionProps): "joined" | "pending" | "none" {
  const isPendingJoinHook = useIsCirclePendingJoin(circle.id);

  const status = (circle.status || "").toLowerCase();
  const isJoined =
    ["joined", "lead", "owner"].includes(status) ||
    circle.is_joined ||
    circle.is_creator;
  if (!isJoined && (status === "pending" || isPendingJoinHook)) {
    return "pending";
  }
  return isJoined || hideJoin ? "joined" : "none";
}

/** Join, Requested or Open, whichever fits the user's place in the circle. */
export function CircleAction({ circle, hideJoin }: CircleActionProps) {
  const membership = useCircleMembership({ circle, hideJoin });

  if (membership === "pending") {
    return (
      <Button variant="secondary" size="sm" disabled>
        Requested
      </Button>
    );
  }
  if (membership === "joined") {
    return (
      <Button asChild variant="outline" size="sm">
        <Link href={`/dashboard/learning-circle/${circle.id}`}>
          Open<span className="sr-only"> {circle.title}</span>
        </Link>
      </Button>
    );
  }
  return (
    <JoinCircleButton circleId={circle.id} title={circle.title} size="sm">
      Join<span className="sr-only"> {circle.title}</span>
    </JoinCircleButton>
  );
}

interface JoinCircleButtonProps {
  circleId: string;
  title: string;
  size?: "sm" | "default";
  children: ReactNode;
}

/** Asks first, since the request goes straight to the circle's lead. */
export function JoinCircleButton({
  circleId,
  title,
  size = "default",
  children,
}: JoinCircleButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const joinCircle = useJoinCircle();

  return (
    <>
      <Button
        type="button"
        size={size}
        onClick={() => setIsConfirming(true)}
        disabled={joinCircle.isPending}
      >
        {children}
      </Button>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={`Join ${title}?`}
        description="Your request goes to the circle's lead. You become a member once they accept it."
        confirmLabel="Send request"
        variant="default"
        isPending={joinCircle.isPending}
        onConfirm={() =>
          joinCircle.mutate(circleId, {
            onSettled: () => setIsConfirming(false),
          })
        }
      />
    </>
  );
}
