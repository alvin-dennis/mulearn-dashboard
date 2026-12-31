/**
 * Invite Link Page Component
 *
 * 📍 src/features/learning-circle/components/invite-link-view.tsx
 *
 * Shows an invitation via shareable link and lets
 * the user accept or reject it.
 */

"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageBanner } from "@/components/ui/page-banner";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { formatShortDate } from "@/lib/datetime";
import { useInviteByLink, useRespondToInviteByLink } from "../hooks";
import { getInviteInfo } from "./pending-invites";

interface InviteLinkViewProps {
  linkId: string;
}

export function InviteLinkView({ linkId }: InviteLinkViewProps) {
  const { data: invite, isLoading } = useInviteByLink(linkId);
  const respondToInvite = useRespondToInviteByLink();

  if (isLoading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-44 rounded-3xl" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  }

  if (respondToInvite.isSuccess) {
    const hasJoined = respondToInvite.variables.data.action === "accept";
    const circleId = invite?.circle_id;
    return (
      <StateDisplay
        variant="no-notifications"
        titleAs="h1"
        title={hasJoined ? "You're in" : "Invitation declined"}
        description={
          hasJoined
            ? "Say hello at the next meeting."
            : "You won't be added to this circle."
        }
        action={
          <Button asChild>
            {hasJoined && circleId ? (
              <Link href={`/dashboard/learning-circle/${circleId}`}>
                Open circle
              </Link>
            ) : (
              <Link href="/dashboard/learning-circle">Browse circles</Link>
            )}
          </Button>
        }
      />
    );
  }

  if (!invite) {
    return (
      <StateDisplay
        variant="not-found"
        titleAs="h1"
        title="This link no longer works"
        description="It may have expired or been replaced. Ask the circle's lead for a new one."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild variant="outline">
              <Link href="/dashboard/learning-circle/invites">
                My invitations
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/learning-circle">Browse circles</Link>
            </Button>
          </div>
        }
      />
    );
  }

  const { circleName, inviterName } = getInviteInfo(invite);
  const details = [
    invite.ig,
    invite.created_at && `Invited ${formatShortDate(invite.created_at)}`,
  ].filter(Boolean);
  const respond = (action: "accept" | "reject") =>
    respondToInvite.mutate({ linkId, data: { action } });

  return (
    <div className="space-y-4">
      <PageBanner
        title={
          <>
            You're invited to{" "}
            <span className="text-brand-blue">{circleName}</span>
          </>
        }
        description={
          inviterName
            ? `${inviterName} invited you to join this learning circle.`
            : "Join this learning circle to learn with its members."
        }
        illustration="/images/illustrations/circle-invite.svg"
      />

      <Card className="gap-3 rounded-2xl p-4 shadow-none">
        <h2 className="font-display text-2xl font-bold text-foreground wrap-anywhere">
          {circleName}
        </h2>
        {details.length > 0 && (
          <p className="text-sm text-muted-foreground wrap-anywhere">
            {details.join(" · ")}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={respondToInvite.isPending}
            onClick={() => respond("reject")}
          >
            Decline
          </Button>
          <Button
            type="button"
            disabled={respondToInvite.isPending}
            onClick={() => respond("accept")}
          >
            Join circle
          </Button>
        </div>
      </Card>
    </div>
  );
}
