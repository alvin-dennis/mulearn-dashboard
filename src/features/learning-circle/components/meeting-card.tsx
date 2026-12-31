/**
 * Meeting Card Component
 *
 * 📍 src/features/learning-circle/components/meeting-card.tsx
 *
 * Plain card with a status bar, a title link that covers it, and RSVP.
 */

"use client";

import { isFuture } from "date-fns";
import { Check, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatShortDate } from "@/lib/datetime";
import type { Meeting } from "../schemas";

interface MeetingCardProps {
  meeting: Meeting;
  showCircleLink?: boolean;
  onRsvp?: (meetingId: string) => void;
  onRemoveRsvp?: (meetingId: string) => void;
  onCancelRsvp?: (meetingId: string) => void;
  isRsvpLoading?: boolean;
}

export function MeetingCard({
  meeting,
  onRsvp,
  onRemoveRsvp,
  onCancelRsvp,
  isRsvpLoading,
}: MeetingCardProps) {
  const meetTime = new Date(meeting.meet_time);
  const isExpired = meeting.is_ended || !isFuture(meetTime);
  // can_remove_rsvp is provided by CircleMeetupMinSerializer after backend update.
  // undefined means not yet cached / old backend — default to showing the button
  // (backend enforces the 30-min cutoff on DELETE).
  const canRemove = meeting.can_remove_rsvp !== false;

  // Choose pill colors based on state
  let pillColor = "bg-primary";
  if (meeting.is_started) pillColor = "bg-success";
  else if (isExpired) pillColor = "bg-muted-foreground/30";
  else if (meeting.is_rsvp) pillColor = "bg-warning";

  return (
    <div className="relative flex w-full flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-colors focus-within:border-brand-blue hover:border-brand-blue/50">
      {/* ─── Status Pill ─── */}
      <div className="flex items-center justify-between">
        <div className={`h-1.5 w-10 rounded-full ${pillColor}`} />
        {meeting.is_started && (
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
          </span>
        )}
      </div>

      {/* ─── Title with Checkmark ─── */}
      <div className="flex items-start gap-2.5 mt-1">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-muted-foreground mt-0.5" />
        <Link
          href={`/dashboard/learning-circle/${meeting.circle_id}/meeting/${meeting.id}`}
          className="text-sm font-semibold leading-snug text-foreground outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
        >
          {meeting.title}
        </Link>
      </div>

      {/* ─── Footer (Avatar + Date + RSVP Actions) ─── */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {[formatShortDate(meeting.meet_time), meeting.meet_place]
            .filter(Boolean)
            .join(" · ")}
        </span>

        {/* RSVP / Change RSVP Actions */}
        {!isExpired &&
          !meeting.is_joined &&
          (meeting.is_rsvp ? (
            canRemove ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="z-10"
                onClick={() =>
                  onRemoveRsvp
                    ? onRemoveRsvp(meeting.id)
                    : onCancelRsvp
                      ? onCancelRsvp(meeting.id)
                      : onRsvp?.(meeting.id)
                }
                disabled={isRsvpLoading}
                aria-label={`Remove RSVP for ${meeting.title}`}
              >
                {isRsvpLoading && <Loader2 className="animate-spin" />}
                Remove RSVP
              </Button>
            ) : (
              <Badge variant="success">
                <Check />
                RSVP'd
              </Badge>
            )
          ) : onRsvp ? (
            <Button
              type="button"
              size="sm"
              className="z-10"
              onClick={() => onRsvp(meeting.id)}
              disabled={isRsvpLoading}
              aria-label={`RSVP to ${meeting.title}`}
            >
              {isRsvpLoading && <Loader2 className="animate-spin" />}
              RSVP
            </Button>
          ) : null)}
      </div>
    </div>
  );
}
