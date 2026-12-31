"use client";

import {
  CalendarClock,
  MapPin,
  MessageSquarePlus,
  Star,
  Video,
} from "lucide-react";
import { useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { StateDisplay } from "@/components/ui/state-display";
import {
  TICKET_GRID_CLASS,
  TicketCard,
  TicketGridSkeleton,
} from "@/components/ui/ticket-card";
import { RateCompanyDialog } from "@/features/company-jobs/components/feedback/rate-company-dialog";
import { formatSessionRange } from "@/features/mentor/lib/session-time";
import { SessionFeedbackDialog } from "@/features/mentor/mentees/components/session-feedback-dialog";
import { chipColor } from "@/lib/chip-colors";
import { formatTime } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import { useParticipantHistory } from "../hooks/use-sessions";
import type { SessionParticipant } from "../schemas";
import {
  getSessionAccess,
  SessionAccessButtons,
  venueDisplay,
} from "./session-access";

const PER_PAGE = 10;

const STATUS_VARIANTS: Record<string, BadgeProps["variant"]> = {
  SCHEDULED: "success",
  REQUESTED: "warning",
  PENDING_APPROVAL: "warning",
  COMPLETED: "secondary",
  CANCELLED: "destructive",
  REJECTED: "destructive",
};

const OVER_STATUSES = ["COMPLETED", "CANCELLED", "REJECTED"];

function prettyStatus(status: string): string {
  return status
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
}

function InviteCard({
  participant,
  onGiveFeedback,
}: {
  participant: SessionParticipant;
  onGiveFeedback: (participant: SessionParticipant) => void;
}) {
  const status = (participant.session_status ?? "").toUpperCase();
  const mode = (participant.session_mode ?? "").toUpperCase();
  const isOnline = mode === "ONLINE" || mode === "HYBRID";
  const isOffline = mode === "OFFLINE" || mode === "HYBRID";
  const isAttended = participant.attendance_status === "ATTENDED";
  // Mentees of a completed company session can rate the company.
  const canRateCompany =
    (participant.session_type ?? "").toUpperCase() === "COMPANY_SESSION" &&
    participant.participant_role === "MENTEE" &&
    status === "COMPLETED" &&
    !!participant.session_id;
  const { meetingUrl, mapUrl } = getSessionAccess(
    participant.session_mode,
    participant.session_meeting_link,
    participant.session_venue,
  );
  const hasAccess = !!(meetingUrl || mapUrl);

  return (
    <TicketCard
      date={participant.session_starts_at}
      caption={formatTime(participant.session_starts_at)}
      emptyLabel="Not set"
      isMuted={OVER_STATUSES.includes(status)}
    >
      <h2 className="font-semibold text-foreground wrap-anywhere">
        {participant.session_title ?? "Session"}
      </h2>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <CalendarClock className="size-3.5" aria-hidden="true" />
          {formatSessionRange(
            participant.session_starts_at,
            participant.session_ends_at,
          )}
        </span>
        {isOnline && (
          <span className="flex items-center gap-1">
            <Video className="size-3.5" aria-hidden="true" />
            Online
          </span>
        )}
        {isOffline && venueDisplay(participant.session_venue) && (
          <span className="flex items-center gap-1">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            {venueDisplay(participant.session_venue)}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {participant.session_entity_name && (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-xs font-medium",
              chipColor(participant.session_entity_name),
            )}
          >
            {participant.session_entity_name}
          </span>
        )}
        {status && (
          <Badge variant={STATUS_VARIANTS[status] ?? "secondary"}>
            {prettyStatus(status)}
          </Badge>
        )}
        {participant.attendance_status && (
          <Badge variant="outline">
            {prettyStatus(participant.attendance_status)}
          </Badge>
        )}
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
        {hasAccess ? (
          <SessionAccessButtons
            mode={participant.session_mode}
            meetingLink={participant.session_meeting_link}
            venue={participant.session_venue}
            status={participant.session_status}
            className="flex-wrap"
          />
        ) : (
          <p className="w-full text-xs text-muted-foreground">
            {status === "SCHEDULED"
              ? "Meeting details will appear here once the host adds them."
              : "You'll be able to join once this session is scheduled."}
          </p>
        )}
        {isAttended && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onGiveFeedback(participant)}
          >
            <MessageSquarePlus className="mr-1.5 size-3.5" />
            Give Feedback
          </Button>
        )}
        {canRateCompany && participant.session_id && (
          <RateCompanyDialog
            interaction="SESSION"
            entityId={participant.session_id}
            companyName={participant.session_entity_name ?? undefined}
            trigger={
              <Button type="button" variant="outline" size="sm">
                <Star className="mr-1.5 size-3.5" aria-hidden="true" />
                Rate company
              </Button>
            }
          />
        )}
      </div>
    </TicketCard>
  );
}

export function MyInvitedSessionsList() {
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useParticipantHistory({
    pageIndex: page,
    perPage: PER_PAGE,
  });
  const participants = data?.data ?? [];
  const totalPages = data?.totalPages ?? 1;
  const totalCount = data?.totalCount;

  const [feedbackParticipant, setFeedbackParticipant] =
    useState<SessionParticipant | null>(null);

  if (isLoading) return <TicketGridSkeleton />;

  if (error && !data) {
    return (
      <QueryErrorState
        title="We couldn't load your sessions"
        error={error}
        onRetry={() => refetch()}
      />
    );
  }

  if (participants.length === 0) {
    return (
      <StateDisplay
        variant="no-events"
        title="No sessions yet"
        description="Sessions you join or are invited to will show up here."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className={TICKET_GRID_CLASS}>
        {participants.map((participant) => (
          <InviteCard
            key={participant.id ?? participant.session_id}
            participant={participant}
            onGiveFeedback={setFeedbackParticipant}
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

      {feedbackParticipant && (
        <SessionFeedbackDialog
          open={!!feedbackParticipant}
          onOpenChange={(v) => !v && setFeedbackParticipant(null)}
          sessionId={feedbackParticipant.session_id ?? ""}
          sessionTitle={feedbackParticipant.session_title ?? "Session"}
        />
      )}
    </div>
  );
}
