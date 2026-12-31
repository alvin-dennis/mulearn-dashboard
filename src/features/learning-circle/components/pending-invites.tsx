/**
 * Pending Invites
 *
 * 📍 src/features/learning-circle/components/pending-invites.tsx
 *
 * The user's circle invites that still need an answer.
 */

"use client";

import Link from "next/link";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { RemoteImage } from "@/components/ui/remote-image";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { CardPager, useCardPages } from "@/features/shared";
import { formatShortDate } from "@/lib/datetime";
import {
  useActiveInvites,
  useRespondToInvite,
  useRespondToInviteByLink,
} from "../hooks";
import type { Invite } from "../schemas";

const PAGE_SIZE = 9;
const GRID_CLASS = "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3";

/** The circle's name and who sent the invite, whichever fields hold them. */
export function getInviteInfo(invite: Invite) {
  const sender = invite.invited_by;
  return {
    circleName:
      invite.circle_name ||
      invite.circle_title ||
      invite.circle ||
      invite.title ||
      "a learning circle",
    inviterName: typeof sender === "string" ? sender : sender?.full_name,
    inviterPicture:
      typeof sender === "string" ? undefined : sender?.profile_pic,
  };
}

interface InviteCardProps {
  invite: Invite;
  isResponding: boolean;
  onRespond: (isAccepted: boolean) => void;
}

function InviteCard({ invite, isResponding, onRespond }: InviteCardProps) {
  const { circleName, inviterName, inviterPicture } = getInviteInfo(invite);
  const details = [
    inviterName && `Invited by ${inviterName}`,
    invite.created_at && formatShortDate(invite.created_at),
  ].filter(Boolean);

  return (
    <Card className="h-full gap-3 rounded-2xl p-4 shadow-none">
      <h2 className="font-bold text-foreground wrap-anywhere">{circleName}</h2>
      {invite.ig && (
        <p className="text-sm text-muted-foreground wrap-anywhere">
          {invite.ig}
        </p>
      )}
      {details.length > 0 && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {inviterName && (
            <span
              aria-hidden="true"
              className="relative flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-blue/10 text-xs font-bold text-brand-blue"
            >
              <RemoteImage
                src={inviterPicture}
                alt=""
                fill
                sizes="28px"
                className="object-cover"
                fallback={inviterName.charAt(0).toUpperCase()}
              />
            </span>
          )}
          <span className="min-w-0 wrap-anywhere">{details.join(" · ")}</span>
        </div>
      )}
      <div className="mt-auto flex flex-wrap gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          aria-label={`Reject invite to ${circleName}`}
          onClick={() => onRespond(false)}
          disabled={isResponding}
        >
          Reject
        </Button>
        <Button
          type="button"
          aria-label={`Accept invite to ${circleName}`}
          onClick={() => onRespond(true)}
          disabled={isResponding}
        >
          Accept
        </Button>
      </div>
    </Card>
  );
}

export function PendingInvites() {
  const { activeInvites, isLoading, invitesError, refetchInvites } =
    useActiveInvites();
  const respondToInvite = useRespondToInvite();
  const respondToInviteByLink = useRespondToInviteByLink();
  const { visible, pager } = useCardPages(activeInvites, PAGE_SIZE);

  const handleRespond = (invite: Invite, isAccepted: boolean) => {
    const action = isAccepted ? "accept" : "reject";
    if (invite.link_id) {
      respondToInviteByLink.mutate({
        linkId: invite.link_id,
        data: { action },
      });
    } else {
      respondToInvite.mutate({ id: String(invite.id ?? ""), action });
    }
  };

  const count = activeInvites.length;

  return (
    <div className="space-y-4">
      <BackLink href="/dashboard/learning-circle">Learning Circles</BackLink>
      <header className="space-y-1">
        <h1 className="font-display text-3xl font-bold text-foreground">
          My <span className="text-brand-blue">Invitations</span>
        </h1>
        {!isLoading && !invitesError && count > 0 && (
          <p className="text-sm text-muted-foreground">
            {count.toLocaleString()} pending circle{" "}
            {count === 1 ? "invitation" : "invitations"} for you
          </p>
        )}
      </header>

      {isLoading ? (
        <div className={GRID_CLASS} aria-busy="true">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      ) : invitesError ? (
        <QueryErrorState
          title="Your invitations didn't load"
          error={invitesError}
          onRetry={() => refetchInvites()}
        />
      ) : count === 0 ? (
        <StateDisplay
          variant="no-notifications"
          title="No pending invitations"
          description="When someone invites you, it shows up here."
          action={
            <Button asChild>
              <Link href="/dashboard/learning-circle">Browse circles</Link>
            </Button>
          }
        />
      ) : (
        <>
          <ul className={GRID_CLASS}>
            {visible.map((invite, index) => (
              <li key={invite.link_id ?? invite.id ?? `invite-${index}`}>
                <InviteCard
                  invite={invite}
                  isResponding={
                    respondToInvite.isPending || respondToInviteByLink.isPending
                  }
                  onRespond={(isAccepted) => handleRespond(invite, isAccepted)}
                />
              </li>
            ))}
          </ul>
          <CardPager label="invitations" {...pager} />
        </>
      )}
    </div>
  );
}
