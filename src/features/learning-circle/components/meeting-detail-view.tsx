/**
 * Meeting Detail View Component
 *
 * 📍 src/features/learning-circle/components/meeting-detail-view.tsx
 *
 * One meeting: a ticket with its main action, the steps from RSVP to report,
 * the reports, who is coming, and the lead's tools.
 */

"use client";

import { addMinutes, format } from "date-fns";
import { Copy, Download, Edit2, ExternalLink, QrCode } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { endpoints } from "@/api/endpoints";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  isNotFoundError,
  QueryErrorState,
} from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { TicketCard } from "@/components/ui/ticket-card";
import { useUserInfo } from "@/features/auth";
import { CardPager, useCardPages } from "@/features/shared";
import { useCsvDownload } from "@/hooks/use-csv-download";
import { formatShortDate, formatTime } from "@/lib/datetime";
import {
  useCircleDetail,
  useCircleMeetings,
  useCircleMembers,
  useCirclePermissions,
  useLeaveMeeting,
  useMeetingDetail,
  usePendingRsvpMeetingIds,
  useRemoveRsvpMeeting,
  useRsvpMeeting,
} from "../hooks";
import type { MeetingAttendee } from "../schemas";
import { AttendeeReportView } from "./attendee-report-view";
import { PersonLine } from "./circle-members";
import { DAYS_OF_WEEK } from "./create-meeting-modal";
import { DeleteMeetingButton } from "./delete-meeting-button";
import { EditMeetingModal } from "./edit-meeting-modal";
import { JoinMeetingModal } from "./join-meeting-modal";
import { MeetingReportForm } from "./meeting-report-form";
import { MeetingSteps } from "./meeting-steps";
import { QrModal } from "./qr-modal";

const ATTENDEES_PER_PAGE = 8;

/** Durations come in hours. A few old meetings have theirs in minutes. */
function getDurationMinutes(duration?: number): number {
  if (!duration || duration <= 0) return 60;
  return duration > 24 ? duration : Math.round(duration * 60);
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [
    hours > 0 && `${hours} ${hours === 1 ? "hour" : "hours"}`,
    rest > 0 && `${rest} min`,
  ]
    .filter(Boolean)
    .join(" ");
}

/** "Weekly on Friday". `recurrence` is a weekday (1 to 7) or a day of the month. */
function describeRecurrence(
  type?: string | null,
  recurrence?: number | null,
): string {
  const day = DAYS_OF_WEEK.find(({ value }) => value === recurrence)?.label;
  if (type === "weekly") return day ? `Weekly on ${day}` : "Weekly";
  if (type === "monthly") {
    return recurrence ? `Monthly on day ${recurrence}` : "Monthly";
  }
  return "Recurring";
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-semibold text-foreground wrap-anywhere">
        {children}
      </dd>
    </div>
  );
}

function MeetingSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <Skeleton className="h-8 w-40 rounded-full" />
      <Skeleton className="h-40 rounded-2xl" />
      <Skeleton className="h-20 rounded-2xl" />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}

interface AttendeesCardProps {
  attendees: MeetingAttendee[];
  /** The API sends ids here, so profiles are found through the members list. */
  getMuid: (userId: string) => string | undefined;
  children?: ReactNode;
}

function AttendeesCard({ attendees, getMuid, children }: AttendeesCardProps) {
  const { visible, pager } = useCardPages(attendees, ATTENDEES_PER_PAGE);
  const joinedCount = attendees.filter((person) => person.is_joined).length;

  return (
    <Card className="gap-2 rounded-2xl p-4 shadow-none">
      <div>
        <h2 className="font-bold text-foreground">
          Attendees ({attendees.length.toLocaleString()})
        </h2>
        {attendees.length > 0 && (
          <p className="text-sm text-muted-foreground">
            {joinedCount.toLocaleString()} joined,{" "}
            {(attendees.length - joinedCount).toLocaleString()} RSVP'd
          </p>
        )}
      </div>
      {attendees.length === 0 ? (
        <StateDisplay
          variant="no-results"
          size="sm"
          title="No attendees yet"
          description="People appear here once they RSVP."
        />
      ) : (
        <ul className="divide-y divide-border">
          {visible.map((person) => (
            <li
              key={person.user_id}
              className="flex items-center justify-between gap-2"
            >
              <PersonLine
                name={person.full_name}
                muid={getMuid(person.user_id)}
                picture={person.profile_pic}
                detail={[
                  person.is_creator && "Created this meeting",
                  person.is_joined ? "Joined" : "RSVP'd",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              />
              {person.is_report_submitted && (
                <Badge variant="success">Report sent</Badge>
              )}
            </li>
          ))}
        </ul>
      )}
      <CardPager label="attendees" {...pager} />
      {children}
    </Card>
  );
}

interface MeetingDetailViewProps {
  meetingId: string;
  circleId: string;
}

export function MeetingDetailView({
  meetingId,
  circleId,
}: MeetingDetailViewProps) {
  const [showEditModal, setShowEditModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showJoinQr, setShowJoinQr] = useState(false);
  const [showLinkQr, setShowLinkQr] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const joinMeetCode = useSearchParams()?.get("join_meet");

  const { downloadCsv, isDownloading } = useCsvDownload(
    endpoints.learningCircle.meetingReportExport(meetingId),
    `meeting-attendees-${meetingId}-${format(new Date(), "yyyy-MM-dd")}.csv`,
  );

  const {
    data: rawMeeting,
    isLoading,
    error,
    refetch,
  } = useMeetingDetail(meetingId);
  const { data: circle } = useCircleDetail(circleId);
  const { data: members } = useCircleMembers(circleId);
  const { data: circleMeetings } = useCircleMeetings(circleId);
  const { data: userInfo } = useUserInfo();
  const rsvpMeeting = useRsvpMeeting();
  const removeRsvpMeeting = useRemoveRsvpMeeting();
  const leaveMeeting = useLeaveMeeting();
  const isRsvpLoading = usePendingRsvpMeetingIds().has(meetingId);
  const permissions = useCirclePermissions(circle ?? undefined, members);

  // The detail response has no recurrence or RSVP fields; the list does.
  const listMeetingInfo = circleMeetings?.find((m) => m.id === meetingId);
  const meeting = rawMeeting
    ? {
        ...rawMeeting,
        is_recurring: rawMeeting.is_recurring ?? listMeetingInfo?.is_recurring,
        recurrence: rawMeeting.recurrence ?? listMeetingInfo?.recurrence,
        recurrence_type:
          rawMeeting.recurrence_type ?? listMeetingInfo?.recurrence_type,
      }
    : undefined;

  const creatorMember = meeting?.created_by_id
    ? members?.members?.find(
        (m) =>
          m.id === meeting.created_by_id || m.muid === meeting.created_by_id,
      )
    : undefined;
  const creatorName = meeting?.created_by || creatorMember?.full_name;
  // Falls back to created_by_id, in case it is already a muid.
  const creatorMuid = creatorMember?.muid || meeting?.created_by_id;
  const isCreator = creatorMuid
    ? members?.members?.some((m) => m.muid === creatorMuid && m.is_leader) ||
      permissions.role === "owner"
    : false;
  const isOwnMeeting = userInfo?.muid != null && userInfo.muid === creatorMuid;

  // Deleting stays possible after the meeting ends, to clean up mistakes.
  const canDelete = permissions.canDeleteMeeting || isOwnMeeting;
  const canEdit =
    (permissions.canEditMeeting || isOwnMeeting) && !meeting?.is_ended;
  const canExportAttendees = permissions.canSubmitReport || isOwnMeeting;

  const currentMember = members?.members?.find(
    (m) => m.muid === userInfo?.muid,
  );
  const currentUserAttendee = userInfo
    ? meeting?.attendees.find(
        (a) =>
          a.user_id === userInfo.muid ||
          (currentMember != null && a.user_id === currentMember.id),
      )
    : undefined;
  const hasJoined = currentUserAttendee?.is_joined ?? false;
  // The server only lets members join, and only while the meeting is running.
  const canJoin = Boolean(
    meeting?.is_started && !meeting.is_ended && !hasJoined && meeting.is_member,
  );

  // Handle an incoming `?join_meet=CODE` (from the shared QR/link) once per
  // code: open the prefilled dialog, or say why they can't join.
  const handledJoinCodeRef = useRef<string | null>(null);
  useEffect(() => {
    if (!joinMeetCode || !meeting) return;
    if (handledJoinCodeRef.current === joinMeetCode) return;
    handledJoinCodeRef.current = joinMeetCode;

    if (canJoin) {
      setShowJoinModal(true);
    } else if (hasJoined) {
      toast.info("You've already joined this meeting.");
    } else if (meeting.is_ended) {
      toast.error("This meeting has ended — you can no longer join.");
    } else if (meeting.is_member) {
      toast.info(
        "This meeting hasn't started yet. You can join once it begins.",
      );
    }
    // Non-members see a card with a button instead of a toast.
  }, [joinMeetCode, meeting, canJoin, hasJoined]);

  const backLink = (
    <BackLink href={`/dashboard/learning-circle/${circleId}`}>
      {circle?.title ?? "circle"}
    </BackLink>
  );

  if (isLoading) return <MeetingSkeleton />;

  if (!meeting) {
    return (
      <div className="space-y-4">
        {backLink}
        {error && !isNotFoundError(error) ? (
          <QueryErrorState
            title="This meeting didn't load"
            error={error}
            onRetry={() => refetch()}
          />
        ) : (
          <StateDisplay
            variant="not-found"
            titleAs="h1"
            title="We can't find this meeting"
            description="It may have been deleted, or the link is wrong."
          />
        )}
      </div>
    );
  }

  const startsAt = new Date(meeting.meet_time);
  const minutes = getDurationMinutes(meeting.duration);
  const endsAt = addMinutes(startsAt, minutes);
  const isOnline = meeting.mode === "online";
  const place = meeting.meet_place || (isOnline ? "Online" : "TBA");
  const recurrence = meeting.is_recurring
    ? describeRecurrence(meeting.recurrence_type, meeting.recurrence)
    : null;

  // Being recurring doesn't keep an ended meeting open.
  const isActive = !meeting.is_ended;
  const isRsvpd = Boolean(currentUserAttendee || listMeetingInfo?.is_rsvp);
  const canRsvp =
    isActive && !meeting.is_started && !isRsvpd && meeting.is_member;
  // The server also enforces the cutoff, so a missing flag means "allowed".
  const canRemoveRsvp =
    isActive &&
    !meeting.is_started &&
    isRsvpd &&
    !hasJoined &&
    meeting.is_member &&
    listMeetingInfo?.can_remove_rsvp !== false;
  const canLeave = hasJoined && isActive;

  const showMeetCode = Boolean(meeting.meet_code && isCreator);
  const showAttendeeReport = meeting.is_ended && currentUserAttendee;
  const showMeetingReport = meeting.is_ended && permissions.canSubmitReport;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(meeting.meet_code ?? "");
      toast.success("Meeting code copied");
    } catch {
      toast.error("Couldn't copy the code");
    }
  };

  const details = (
    <Card className="gap-4 rounded-2xl p-4 shadow-none">
      <h2 className="font-bold text-foreground">Meeting details</h2>
      {meeting.description && (
        <p className="text-sm whitespace-pre-line text-foreground wrap-anywhere">
          {meeting.description}
        </p>
      )}
      <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
        <Fact label="Date">{formatShortDate(meeting.meet_time)}</Fact>
        <Fact label="Time">
          {formatTime(meeting.meet_time)} to {formatTime(endsAt.toISOString())}
        </Fact>
        <Fact label="Duration">{formatDuration(minutes)}</Fact>
        <Fact label={isOnline ? "Platform" : "Location"}>
          {isOnline && meeting.meet_link ? (
            <a
              href={meeting.meet_link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-brand-blue hover:underline"
            >
              {place}
              <ExternalLink className="size-3.5" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ) : (
            place
          )}
        </Fact>
        {recurrence && <Fact label="Recurrence">{recurrence}</Fact>}
        <Fact label="Interest Group">{meeting.ig}</Fact>
        {creatorName && <Fact label="Created by">{creatorName}</Fact>}
      </dl>
      {isOnline && meeting.meet_link && (
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowLinkQr(true)}
          >
            <QrCode />
            Show Link QR
          </Button>
        </div>
      )}
    </Card>
  );

  return (
    <div className="space-y-4">
      {backLink}

      <TicketCard
        date={meeting.meet_time}
        caption={formatTime(meeting.meet_time)}
        emptyLabel="Not set"
        isMuted={meeting.is_ended}
        className="h-auto"
      >
        <h1 className="font-display text-2xl font-bold text-foreground wrap-anywhere">
          {meeting.title}
        </h1>
        <p className="text-sm text-muted-foreground wrap-anywhere">
          {[
            place,
            formatDuration(minutes),
            recurrence,
            creatorName && `Created by ${creatorName}`,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <div className="flex flex-wrap gap-2">
          {meeting.is_ended ? (
            <Badge variant="secondary">Ended</Badge>
          ) : meeting.is_started ? (
            <Badge variant="success">Happening now</Badge>
          ) : (
            <Badge
              variant="secondary"
              className="bg-brand-blue/10 text-brand-blue"
            >
              Upcoming
            </Badge>
          )}
          {hasJoined ? (
            <Badge variant="success">You joined</Badge>
          ) : (
            isRsvpd && isActive && <Badge variant="purple">You're going</Badge>
          )}
        </div>
        <div className="flex flex-wrap gap-2 empty:hidden">
          {canRsvp && (
            <Button
              type="button"
              disabled={isRsvpLoading}
              onClick={() => rsvpMeeting.mutate(meetingId)}
            >
              RSVP
            </Button>
          )}
          {canRemoveRsvp && (
            <Button
              type="button"
              variant="outline"
              disabled={isRsvpLoading}
              onClick={() => removeRsvpMeeting.mutate(meetingId)}
            >
              Remove RSVP
            </Button>
          )}
          {canJoin && (
            <Button type="button" onClick={() => setShowJoinModal(true)}>
              Join Meeting
            </Button>
          )}
          {canLeave && (
            <Button
              type="button"
              variant="destructive"
              onClick={() => setShowLeaveConfirm(true)}
            >
              Leave Meeting
            </Button>
          )}
        </div>
      </TicketCard>

      {meeting.is_member ? (
        <MeetingSteps
          startsAt={startsAt}
          endsAt={endsAt}
          isStarted={meeting.is_started}
          isEnded={meeting.is_ended}
          isRsvpd={isRsvpd}
          hasJoined={hasJoined}
          hasReported={currentUserAttendee?.is_report_submitted ?? false}
          goingCount={meeting.attendees.length}
        />
      ) : (
        <Card className="flex-row flex-wrap items-center justify-between gap-3 rounded-2xl border-brand-blue/20 bg-brand-blue/5 p-4 shadow-none">
          <div>
            <h2 className="font-bold text-foreground">Join the circle first</h2>
            <p className="text-sm text-muted-foreground">
              Members can RSVP and join its meetings.
            </p>
          </div>
          <Button asChild>
            <Link href={`/dashboard/learning-circle/${circleId}`}>
              Go to Circle
            </Link>
          </Button>
        </Card>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-4">
          {showAttendeeReport && (
            <AttendeeReportView
              meetingId={meetingId}
              isLocked={!hasJoined}
              instructions={meeting.report_description}
            />
          )}
          {showMeetingReport && (
            <MeetingReportForm
              meetingId={meetingId}
              attendees={meeting.attendees}
            />
          )}
          {details}
          {(canEdit || canDelete) && (
            <Card className="gap-3 rounded-2xl p-4 shadow-none">
              <h2 className="font-bold text-foreground">For the lead</h2>
              <div className="flex flex-wrap gap-2">
                {canEdit && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowEditModal(true)}
                  >
                    <Edit2 />
                    Edit Meeting
                  </Button>
                )}
                {canDelete && (
                  <DeleteMeetingButton
                    meetingId={meetingId}
                    meetingTitle={meeting.title}
                    circleId={circleId}
                    isRecurring={meeting.is_recurring}
                  />
                )}
              </div>
            </Card>
          )}
        </div>

        <aside className="space-y-4">
          {showMeetCode && (
            <Card className="gap-3 rounded-2xl p-4 shadow-none">
              <h2 className="font-bold text-foreground">Meeting code</h2>
              <p className="flex flex-wrap gap-1.5 rounded-xl bg-brand-blue/10 p-3">
                <span className="sr-only">{meeting.meet_code}</span>
                {[...(meeting.meet_code ?? "")].map((character, index) => (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: a code can repeat a character
                    key={index}
                    aria-hidden="true"
                    className="flex size-8 items-center justify-center rounded-lg border border-brand-blue bg-card font-bold text-brand-blue"
                  >
                    {character}
                  </span>
                ))}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={copyCode}
                >
                  <Copy />
                  Copy
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowJoinQr(true)}
                >
                  <QrCode />
                  Share QR
                </Button>
              </div>
            </Card>
          )}

          <AttendeesCard
            attendees={meeting.attendees}
            getMuid={(userId) =>
              members?.members?.find((member) => member.id === userId)?.muid
            }
          >
            {canExportAttendees && (
              <div>
                <Button
                  type="button"
                  id="meeting-attendees-export-csv"
                  variant="outline"
                  size="sm"
                  onClick={downloadCsv}
                  disabled={isDownloading}
                >
                  <Download />
                  {isDownloading ? "Downloading…" : "Download attendees CSV"}
                </Button>
              </div>
            )}
          </AttendeesCard>
        </aside>
      </div>

      <EditMeetingModal
        circleId={circleId}
        meeting={meeting}
        open={showEditModal}
        onOpenChange={setShowEditModal}
      />
      <JoinMeetingModal
        meetingId={meetingId}
        open={showJoinModal}
        onOpenChange={setShowJoinModal}
        defaultCode={joinMeetCode || ""}
        meetLink={meeting.meet_link ?? undefined}
      />
      {meeting.meet_code && (
        <QrModal
          open={showJoinQr}
          onOpenChange={setShowJoinQr}
          title="Join Meeting"
          description={`Scan this QR code or use code ${meeting.meet_code} to join the meeting.`}
          value={
            typeof window !== "undefined"
              ? `${window.location.origin}/dashboard/learning-circle/${circleId}/meeting/${meetingId}?join_meet=${meeting.meet_code}`
              : ""
          }
        />
      )}
      {meeting.meet_link && (
        <QrModal
          open={showLinkQr}
          onOpenChange={setShowLinkQr}
          title="Meeting Link"
          description="Scan this QR code to open the online meeting link directly."
          value={meeting.meet_link}
        />
      )}
      <ConfirmDialog
        open={showLeaveConfirm}
        onOpenChange={setShowLeaveConfirm}
        variant="warning"
        title="Leave this meeting?"
        description={`You will be removed from the attendees. You can rejoin while the meeting is running.${meeting.meet_link ? " If it's open in another tab, close that tab yourself." : ""}`}
        confirmLabel="Leave Meeting"
        cancelLabel="Stay"
        isPending={leaveMeeting.isPending}
        onConfirm={() =>
          leaveMeeting.mutate(meetingId, {
            onSuccess: () => setShowLeaveConfirm(false),
          })
        }
      />
    </div>
  );
}
