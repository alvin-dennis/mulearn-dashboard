"use client";

import { ChevronLeft, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { formatShortDate } from "@/lib/datetime";
import {
  useActiveInvites,
  useRespondToInvite,
  useRespondToInviteByLink,
} from "../hooks";

export function PendingInvites() {
  const { activeInvites, isLoading } = useActiveInvites();
  const respondToInvite = useRespondToInvite();
  const respondToInviteByLink = useRespondToInviteByLink();

  const handleRespond = (id: string, isLink: boolean, isAccepted: boolean) => {
    const action = isAccepted ? "accept" : "reject";
    if (isLink) {
      respondToInviteByLink.mutate({ linkId: id, data: { action } });
    } else {
      respondToInvite.mutate({ id, action });
    }
  };

  const filteredInvites = activeInvites;
  const isResponding =
    respondToInvite.isPending || respondToInviteByLink.isPending;

  if (isLoading) {
    return (
      <div className="flex min-h-72 items-center justify-center">
        <Spinner className="size-6 text-brand-blue" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/dashboard/learning-circle"
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-[13px] font-medium text-muted-foreground
            transition-all duration-200 hover:bg-muted hover:text-foreground hover:border-border"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Back to Circles
        </Link>
        <h1 className="mt-4 text-[24px] font-bold tracking-[-0.02em] text-foreground">
          My Invitations
        </h1>
        <p className="mt-1 text-[14px] text-muted-foreground">
          Pending circle invitations for you
        </p>
      </div>

      {filteredInvites.length === 0 ? (
        <div className="lc-fade-in flex flex-col items-center justify-center rounded-2xl bg-muted px-8 py-20 text-center">
          <Image
            src="/images/illustrations/no-tasks.svg"
            alt="No pending invitations"
            width={1536}
            height={1024}
            className="h-auto w-full max-w-80 mb-3.5"
          />
          <p className="text-[15px] font-semibold text-foreground">
            No Pending Invitations
          </p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            You don&apos;t have any pending circle invitations.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredInvites.map((invite, index) => {
            const inviteKey =
              invite.id || invite.link_id || `pending-invite-${index}`;
            const targetId = invite.link_id || invite.id || "";
            const isLink = !!invite.link_id;
            let inviterName = "";
            if (invite.invited_by) {
              if (typeof invite.invited_by === "object") {
                inviterName = invite.invited_by.full_name || "Unknown";
              } else {
                inviterName = invite.invited_by;
              }
            }

            const circleName = String(
              invite.circle_name ||
                invite.circle_title ||
                invite.circle ||
                invite.title ||
                "Learning circle",
            );
            const details = [
              inviterName && `Invited by ${inviterName}`,
              invite.created_at && formatShortDate(invite.created_at),
            ].filter(Boolean);

            return (
              <article
                key={String(inviteKey)}
                className="flex flex-col rounded-2xl border border-border bg-card p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                    <Mail className="size-5" />
                  </div>
                  <h2 className="min-w-0 text-base font-semibold text-foreground wrap-anywhere">
                    {circleName}
                  </h2>
                </div>
                {details.length > 0 && (
                  <p className="mt-3 text-sm text-muted-foreground">
                    {details.join(" · ")}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={`Reject invite to ${circleName}`}
                    onClick={() =>
                      handleRespond(String(targetId), isLink, false)
                    }
                    disabled={isResponding}
                  >
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    aria-label={`Accept invite to ${circleName}`}
                    onClick={() =>
                      handleRespond(String(targetId), isLink, true)
                    }
                    disabled={isResponding}
                  >
                    Accept
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
