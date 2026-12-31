/**
 * Circle Meetings
 *
 * 📍 src/features/learning-circle/components/circle-meetings.tsx
 *
 * The next meeting as a ticket, and the circle's other meetings as a list.
 */

"use client";

import { isFuture } from "date-fns";
import Link from "next/link";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TicketCard } from "@/components/ui/ticket-card";
import { CardPager, useCardPages } from "@/features/shared";
import { formatDateTime, formatTime } from "@/lib/datetime";
import {
  useCircleMeetings,
  usePendingRsvpMeetingIds,
  useRemoveRsvpMeeting,
  useRsvpMeeting,
  useUserMeetings,
} from "../hooks";
import type { Meeting } from "../schemas";

const PAGE_SIZE = 5;

const isOver = (meeting: Meeting) =>
  meeting.is_ended || !isFuture(new Date(meeting.meet_time));

const isLive = (meeting: Meeting) => meeting.is_started && !meeting.is_ended;

/** The circle's meetings, split into the next one and the rest. */
export function useMeetingsOf(circleId: string) {
  const query = useCircleMeetings(circleId);
  const { data: saved } = useUserMeetings({ saved: true });

  const { next, others } = useMemo(() => {
    const savedIds = new Set(
      saved?.filter((item) => item.is_rsvp !== false).map((item) => item.id),
    );
    const meetings = (query.data ?? []).map((meeting) => ({
      ...meeting,
      is_rsvp: meeting.is_rsvp ?? savedIds.has(meeting.id),
    }));
    const upcoming = meetings
      .filter((meeting) => isLive(meeting) || !isOver(meeting))
      .sort((a, b) => Date.parse(a.meet_time) - Date.parse(b.meet_time));
    return {
      next: upcoming.at(0),
      others: meetings.filter((meeting) => meeting.id !== upcoming.at(0)?.id),
    };
  }, [query.data, saved]);

  return { ...query, next, others };
}

function MeetingStatus({ meeting }: { meeting: Meeting }) {
  if (isLive(meeting)) return <Badge variant="success">Live now</Badge>;
  if (isOver(meeting)) return <Badge variant="secondary">Ended</Badge>;
  return (
    <Badge variant="secondary" className="bg-brand-blue/10 text-brand-blue">
      Upcoming
    </Badge>
  );
}

function RsvpButton({ meeting }: { meeting: Meeting }) {
  const rsvp = useRsvpMeeting();
  const removeRsvp = useRemoveRsvpMeeting();
  const isPending = usePendingRsvpMeetingIds().has(meeting.id);

  if (isOver(meeting) || meeting.is_joined) return null;
  // Undefined means an older response; the server enforces the cutoff anyway.
  if (meeting.is_rsvp && meeting.can_remove_rsvp === false) {
    return <Badge variant="success">RSVP'd</Badge>;
  }
  const { mutate } = meeting.is_rsvp ? removeRsvp : rsvp;
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={() => mutate(meeting.id)}
    >
      {meeting.is_rsvp ? "Remove RSVP" : "RSVP"}
      <span className="sr-only"> for {meeting.title}</span>
    </Button>
  );
}

const getHref = (meeting: Meeting) =>
  `/dashboard/learning-circle/${meeting.circle_id}/meeting/${meeting.id}`;

const getPlace = (meeting: Meeting) =>
  meeting.mode === "online" ? "Online" : meeting.meet_place;

export function NextMeeting({ meeting }: { meeting: Meeting }) {
  return (
    <TicketCard
      date={meeting.meet_time}
      caption={formatTime(meeting.meet_time)}
      emptyLabel="Not set"
      className="h-auto"
    >
      <h2 className="font-bold text-foreground wrap-anywhere">
        Next: {meeting.title}
      </h2>
      <p className="text-sm text-muted-foreground wrap-anywhere">
        {[
          meeting.created_by,
          getPlace(meeting),
          meeting.is_recurring &&
            `Repeats${meeting.recurrence_type ? ` ${meeting.recurrence_type}` : ""}`,
          `${meeting.attendees_count.toLocaleString()} going`,
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <div>
        <MeetingStatus meeting={meeting} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <RsvpButton meeting={meeting} />
        <Button asChild size="sm">
          <Link href={getHref(meeting)}>Open meeting</Link>
        </Button>
      </div>
    </TicketCard>
  );
}

export function MeetingRows({ meetings }: { meetings: Meeting[] }) {
  const { visible, pager } = useCardPages(meetings, PAGE_SIZE);

  return (
    <div className="space-y-4">
      <ul className="divide-y divide-border rounded-2xl border border-border bg-card px-4">
        {visible.map((meeting) => (
          <li
            key={meeting.id}
            className="flex flex-wrap items-center gap-3 py-3"
          >
            <div className="min-w-0 flex-1 basis-48">
              <p className="font-semibold text-foreground wrap-anywhere">
                {meeting.title}
              </p>
              <p className="text-sm text-muted-foreground wrap-anywhere">
                {[
                  formatDateTime(meeting.meet_time),
                  getPlace(meeting),
                  `${meeting.attendees_count.toLocaleString()} ${meeting.attendees_count === 1 ? "attendee" : "attendees"}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <MeetingStatus meeting={meeting} />
              <RsvpButton meeting={meeting} />
              <Button asChild variant="outline" size="sm">
                <Link href={getHref(meeting)}>
                  Open<span className="sr-only"> {meeting.title}</span>
                </Link>
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <CardPager label="meetings" {...pager} />
    </div>
  );
}
