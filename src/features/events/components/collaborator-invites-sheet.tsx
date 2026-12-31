"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { RemoteImage } from "@/components/ui/remote-image";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { CardPager, useCardPages } from "@/features/shared";
import {
  formatEventDateTime,
  type PendingCollaboratorInvite,
  useAcceptCollaboratorInvite,
  useRejectCollaboratorInvite,
} from "../hooks";
import { formatScopeLabel } from "../lib/event-display";
import { toPartner } from "./event-people-cards";

const GRID_CLASS = "grid grid-cols-2 gap-3 sm:grid-cols-3";

interface CollaboratorInvitesSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invites: PendingCollaboratorInvite[];
  isLoading: boolean;
  isError: boolean;
  error?: unknown;
  onRetry: () => void;
  onOpenEvent: (eventId: string) => void;
}

export function CollaboratorInvitesSheet({
  open,
  onOpenChange,
  invites,
  isLoading,
  isError,
  error,
  onRetry,
  onOpenEvent,
}: CollaboratorInvitesSheetProps) {
  const acceptInvite = useAcceptCollaboratorInvite();
  const rejectInvite = useRejectCollaboratorInvite();
  const [activeInviteId, setActiveInviteId] = useState<string | null>(null);
  const { visible, pager } = useCardPages(invites, 6);

  const respond = (
    mutation: typeof acceptInvite | typeof rejectInvite,
    invite: PendingCollaboratorInvite,
  ) => {
    setActiveInviteId(invite.collaborator.id);
    mutation.mutate({
      eventId: invite.eventId,
      collabId: invite.collaborator.id,
    });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto p-0 sm:max-w-2xl">
        <SheetHeader className="border-b">
          <SheetTitle>Collaboration Invites</SheetTitle>
          <SheetDescription>
            {invites.length} pending{" "}
            {invites.length === 1 ? "request" : "requests"}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 p-4">
          {isLoading ? (
            <div className={GRID_CLASS}>
              {["a", "b", "c", "d", "e", "f"].map((key) => (
                <Skeleton key={key} className="h-80 rounded-2xl" />
              ))}
            </div>
          ) : isError ? (
            <QueryErrorState
              title="We couldn't load your invites"
              error={error}
              onRetry={onRetry}
            />
          ) : invites.length === 0 ? (
            <StateDisplay
              variant="no-results"
              title="No pending invites"
              description="New invites will appear here."
            />
          ) : (
            <>
              <ul className={GRID_CLASS}>
                {visible.map((invite) => {
                  const { collaborator, eventTitle } = invite;
                  const isBusy =
                    activeInviteId === collaborator.id &&
                    (acceptInvite.isPending || rejectInvite.isPending);

                  return (
                    <li
                      key={collaborator.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card"
                    >
                      <div className="relative aspect-4/5 w-full shrink-0 bg-muted">
                        <RemoteImage
                          src={
                            invite.eventCoverImage ?? "/images/fallback.webp"
                          }
                          alt=""
                          fill
                          sizes="(min-width: 640px) 210px, 50vw"
                          quality={90}
                          className="object-cover"
                        />
                      </div>
                      <div className="flex flex-1 flex-col gap-2 p-3">
                        <h3 className="text-sm font-semibold text-foreground wrap-anywhere">
                          {eventTitle}
                        </h3>
                        <div className="text-xs text-muted-foreground wrap-anywhere">
                          <p>{toPartner(collaborator).name}</p>
                          <p>
                            {formatScopeLabel(
                              collaborator.entity_type.replace("collab_", ""),
                            )}
                            {collaborator.role_label &&
                              ` · ${collaborator.role_label}`}
                          </p>
                          <p>
                            {formatEventDateTime(invite.eventStartDatetime)}
                          </p>
                        </div>
                        <div className="mt-auto flex flex-wrap gap-2 pt-1">
                          <Button
                            size="sm"
                            variant="outline"
                            aria-label={`Reject invite to ${eventTitle}`}
                            disabled={isBusy}
                            onClick={() => respond(rejectInvite, invite)}
                          >
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            aria-label={`Accept invite to ${eventTitle}`}
                            disabled={isBusy}
                            onClick={() => respond(acceptInvite, invite)}
                          >
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="plain"
                            disabled={isBusy}
                            onClick={() => onOpenEvent(invite.eventId)}
                          >
                            Open Event
                            <span className="sr-only">: {eventTitle}</span>
                          </Button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <CardPager label="invites" {...pager} />
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
