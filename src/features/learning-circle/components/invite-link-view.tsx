/**
 * Invite Link Page Component
 *
 * 📍 src/features/learning-circle/components/invite-link-view.tsx
 *
 * Shows an invitation via shareable link and lets
 * the user accept or reject it.
 */

"use client";

import { Check, Loader2, Users, X } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useInviteByLink, useRespondToInviteByLink } from "../hooks";

interface InviteLinkViewProps {
  linkId: string;
}

export function InviteLinkView({ linkId }: InviteLinkViewProps) {
  const { data: invite, isLoading, isError } = useInviteByLink(linkId);
  const respondToInvite = useRespondToInviteByLink();

  const handleRespond = (isAccepted: boolean) => {
    respondToInvite.mutate({
      linkId,
      data: { action: isAccepted ? "accept" : "reject" },
    });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (isError || !invite) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10">
          <X className="h-8 w-8 text-destructive" />
        </div>
        <h1 className="text-xl font-bold text-foreground">
          This invite no longer works
        </h1>
        <p className="text-sm text-muted-foreground">
          Ask the circle lead for a new link.
        </p>
        <Button asChild>
          <Link href="/dashboard/learning-circle">Browse circles</Link>
        </Button>
      </div>
    );
  }

  if (respondToInvite.isSuccess) {
    return (
      <div className="flex min-h-96 flex-col items-center justify-center gap-4 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-success/10 text-success">
          <Check className="size-8" />
        </div>
        <h1 className="text-xl font-bold text-foreground">Response sent</h1>
        <Button asChild>
          <Link href="/dashboard/learning-circle">Go to circles</Link>
        </Button>
      </div>
    );
  }

  let inviterName = "";
  if (invite.invited_by) {
    if (typeof invite.invited_by === "object") {
      inviterName = invite.invited_by.full_name || "Unknown";
    } else {
      inviterName = invite.invited_by;
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-6">
      <div className="flex size-12 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
        <Users className="size-6" />
      </div>
      <h1 className="mt-4 text-2xl font-bold text-foreground wrap-anywhere">
        You're invited to{" "}
        <span className="text-brand-blue">
          {invite.circle_name ||
            invite.circle_title ||
            invite.circle ||
            invite.title ||
            "a learning circle"}
        </span>
      </h1>
      {inviterName && (
        <p className="mt-1 text-sm text-muted-foreground">
          {inviterName} invited you to join.
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() => handleRespond(false)}
          disabled={respondToInvite.isPending}
        >
          Decline
        </Button>
        <Button
          onClick={() => handleRespond(true)}
          disabled={respondToInvite.isPending}
        >
          {respondToInvite.isPending && <Loader2 className="animate-spin" />}
          Join circle
        </Button>
      </div>
    </div>
  );
}
