"use client";

import {
  CalendarClock,
  Check,
  LogIn,
  MapPin,
  UserRound,
  Users,
  Video,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { StateDisplay } from "@/components/ui/state-display";
import {
  TICKET_GRID_CLASS,
  TicketCard,
  TicketGridSkeleton,
} from "@/components/ui/ticket-card";
import { formatSessionRange } from "@/features/mentor/lib/session-time";
import { chipColor } from "@/lib/chip-colors";
import { formatTime } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import {
  useAvailableSessions,
  useJoinSession,
  useParticipantHistory,
} from "../hooks/use-sessions";
import type { Session } from "../schemas";
import { ExpandableText } from "./expandable-text";
import { SessionAccessButtons, venueDisplay } from "./session-access";

const PER_PAGE = 10;

function SessionCard({
  session,
  alreadyJoined,
}: {
  session: Session;
  alreadyJoined: boolean;
}) {
  const { mutate: join, isPending } = useJoinSession();
  const [justJoined, setJustJoined] = useState(false);
  const joined = alreadyJoined || justJoined;

  const mode = (session.mode ?? "").toUpperCase();
  const isOnline = mode === "ONLINE" || mode === "HYBRID";
  const isOffline = mode === "OFFLINE" || mode === "HYBRID";
  const groupName = session.ig_name ?? session.entity_name;

  return (
    <TicketCard
      date={session.starts_at}
      caption={formatTime(session.starts_at)}
      emptyLabel="Not set"
    >
      <h2 className="font-semibold text-foreground wrap-anywhere">
        {session.title}
      </h2>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {session.created_by_name && (
          <span className="flex items-center gap-1">
            <UserRound className="size-3.5" aria-hidden="true" />
            {session.created_by_name}
          </span>
        )}
        <span className="flex items-center gap-1">
          <CalendarClock className="size-3.5" aria-hidden="true" />
          {formatSessionRange(session.starts_at, session.ends_at)}
        </span>
        {isOnline && (
          <span className="flex items-center gap-1">
            <Video className="size-3.5" aria-hidden="true" />
            Online
          </span>
        )}
        {isOffline && venueDisplay(session.venue) && (
          <span className="flex items-center gap-1">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            {venueDisplay(session.venue)}
          </span>
        )}
        {session.max_participants ? (
          <span className="flex items-center gap-1">
            <Users className="size-3.5" aria-hidden="true" />
            {session.max_participants} seats
          </span>
        ) : null}
      </div>
      {groupName && (
        <span
          className={cn(
            "w-fit rounded-full px-2 py-0.5 text-xs font-medium",
            chipColor(groupName),
          )}
        >
          {groupName}
        </span>
      )}
      {session.description && (
        <ExpandableText text={session.description} title={session.title} />
      )}

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
        <Button
          type="button"
          size="sm"
          disabled={isPending || joined}
          onClick={() =>
            join(session.id, { onSuccess: () => setJustJoined(true) })
          }
        >
          {joined ? (
            <>
              <Check className="mr-1.5 size-4" />
              Joined
            </>
          ) : (
            <>
              <LogIn className="mr-1.5 size-4" />
              {isPending ? "Joining…" : "Join"}
            </>
          )}
        </Button>
        {/* Always surface how to attend: meeting link (online) / map (offline). */}
        <SessionAccessButtons
          mode={session.mode}
          meetingLink={session.meeting_link}
          venue={session.venue}
          status={session.status}
          className="flex-wrap"
        />
      </div>
    </TicketCard>
  );
}

export function AvailableSessionsList() {
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useAvailableSessions({
    pageIndex: page,
    perPage: PER_PAGE,
  });
  const { data: history } = useParticipantHistory({ perPage: 100 });
  const sessions = data?.data ?? [];
  const totalPages = data?.totalPages ?? 1;
  const totalCount = data?.totalCount;

  // Sessions the student is already a participant of so the card reflects "Joined"
  // persistently across reloads.
  const joinedIds = new Set(
    (history?.data ?? [])
      .map((p) => p.session_id)
      .filter((id): id is string => Boolean(id)),
  );

  if (isLoading) return <TicketGridSkeleton />;

  if (error && !data) {
    return (
      <QueryErrorState
        title="We couldn't load the available sessions"
        error={error}
        onRetry={() => refetch()}
      />
    );
  }

  if (sessions.length === 0) {
    return (
      <StateDisplay
        variant="no-events"
        title="No sessions to join right now"
        description="Scheduled sessions from your interest groups will show up here."
        action={
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/interest-groups">
              Browse interest groups
            </Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className={TICKET_GRID_CLASS}>
        {sessions.map((session) => (
          <SessionCard
            key={session.id}
            session={session}
            alreadyJoined={joinedIds.has(session.id)}
          />
        ))}
      </div>
      {totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
          perPage={PER_PAGE}
          totalCount={totalCount}
        />
      )}
    </div>
  );
}
