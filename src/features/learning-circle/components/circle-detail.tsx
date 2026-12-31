/**
 * Circle Detail Component
 *
 * Clean, minimal layout matching Aviro project manager reference.
 * White cards, subtle borders, label-value metadata rows.
 * Two-column: left (info + meetings), right (members + admin).
 */

"use client";

import {
  Calendar,
  Check,
  Clock,
  Crown,
  Edit,
  Loader2,
  Plus,
  Repeat,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RemoteImage } from "@/components/ui/remote-image";
import { Spinner } from "@/components/ui/spinner";
import { getClusterStyle } from "@/features/interest-groups/lib/cluster";
import { useInterestGroupsList } from "@/features/profile";
import { formatShortDate } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import {
  useCircleDetail,
  useCircleMeetings,
  useCircleMembers,
  useCirclePermissions,
  useIsCirclePendingJoin,
  useJoinCircle,
  useLeaveMeeting,
  usePendingRsvpMeetingIds,
  useRemoveRsvpMeeting,
  useRsvpMeeting,
  useUserMeetings,
} from "../hooks";
import { CreateMeetingModal } from "./create-meeting-modal";
import { DeleteCircleButton } from "./delete-circle-button";
import { EditCircleModal } from "./edit-circle-modal";
import { InviteManagerCard } from "./invite-section";
import { LeaveCircleButton } from "./leave-circle-button";
import { MeetingCard } from "./meeting-card";
import { MemberList } from "./member-list";
import { TransferLeadModal } from "./transfer-lead-modal";

interface CircleDetailProps {
  circleId: string;
}

export function CircleDetail({ circleId }: CircleDetailProps) {
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateMeetingModal, setShowCreateMeetingModal] = useState(false);
  const [showTransferLeadModal, setShowTransferLeadModal] = useState(false);
  const [_showInviteForm, _setShowInviteForm] = useState(false);

  const { data: circle, isLoading } = useCircleDetail(circleId);
  const { data: igData } = useInterestGroupsList();
  const clusterStyle = getClusterStyle(
    igData?.interestGroup.find((ig) => ig.name === circle?.ig)?.category,
  );
  const { data: members } = useCircleMembers(circleId);
  const { data: meetings } = useCircleMeetings(circleId);
  const { data: userSavedMeetings } = useUserMeetings({ saved: true });
  const rsvpMeeting = useRsvpMeeting();
  const removeRsvpMeeting = useRemoveRsvpMeeting();
  const pendingRsvpMeetingIds = usePendingRsvpMeetingIds();
  const _leaveMeeting = useLeaveMeeting();
  const joinCircle = useJoinCircle();
  const isPendingJoinHook = useIsCirclePendingJoin(circleId);

  const permissions = useCirclePermissions(circle ?? undefined, members);
  const statusStr = (
    (circle as { status?: string })?.status || ""
  ).toLowerCase();
  const isPendingJoin = statusStr === "pending" || isPendingJoinHook;

  const rsvpdMeetingIds = useMemo(() => {
    return new Set(
      userSavedMeetings?.filter((m) => m.is_rsvp !== false).map((m) => m.id) ??
        [],
    );
  }, [userSavedMeetings]);

  const handleJoin = () => joinCircle.mutate(circleId);
  const handleRsvp = (meetingId: string) => {
    if (pendingRsvpMeetingIds.has(meetingId)) return;
    rsvpMeeting.mutate(meetingId);
  };
  const handleRemoveRsvp = (meetingId: string) => {
    if (pendingRsvpMeetingIds.has(meetingId)) return;
    removeRsvpMeeting.mutate(meetingId);
  };
  const handleCancelRsvp = (meetingId: string) => {
    if (pendingRsvpMeetingIds.has(meetingId)) return;
    removeRsvpMeeting.mutate(meetingId);
  };

  if (isLoading || !circle) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  const hasDescription =
    circle.description && circle.description !== circle.title;

  const circleLead =
    members?.owner ||
    members?.members?.find((m) => m.is_leader) ||
    circle.created_by;

  const handleFocusInviteInput = () => {
    const inputEl = document.getElementById("send-muid");
    if (inputEl) {
      inputEl.scrollIntoView({ behavior: "smooth", block: "center" });
      inputEl.focus();
    }
  };

  return (
    <div className="w-full">
      <BackLink href="/dashboard/learning-circle" className="mb-4">
        Learning circles
      </BackLink>

      {/* ─── TWO-COLUMN GRID ─── */}
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* ════ LEFT COLUMN ════ */}
        <div className="flex-1 space-y-8 min-w-0">
          {/* ── Main Info Card ── */}
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-border">
              <span className="min-w-0 truncate text-[15px] font-bold text-foreground">
                Learning Circle — {circle.ig ?? "General"}
              </span>
              <span className="shrink-0 inline-flex rounded-full border border-border px-3 py-1 text-[12px] font-semibold text-foreground">
                Active
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                {permissions.role ? (
                  <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-[13px] font-semibold text-foreground">
                    <Check className="h-4 w-4 text-success" />
                    {`Joined as ${permissions.role === "lead" ? "Lead" : "Member"}`}
                  </span>
                ) : isPendingJoin ? (
                  <span className="inline-flex items-center gap-2 rounded-full border border-warning/30 bg-warning/10 px-3 py-1.5 text-[13px] font-semibold text-warning">
                    <Clock className="h-4 w-4 text-warning" />
                    Requested
                  </span>
                ) : (
                  <Button
                    type="button"
                    variant="default"
                    onClick={handleJoin}
                    disabled={joinCircle.isPending}
                  >
                    {joinCircle.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <UserPlus className="h-4 w-4" />
                    )}
                    Join Circle
                  </Button>
                )}
              </div>

              {permissions.canEditCircle && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowEditModal(true)}
                >
                  <Edit />
                  Edit circle
                </Button>
              )}
            </div>

            {/* Title Section */}
            <div className="mt-6">
              <p className="text-[13px] font-medium text-muted-foreground">
                {circle.org ?? "Organization"}
              </p>
              <h1 className="mt-1 text-2xl font-bold text-foreground wrap-anywhere md:text-3xl">
                {circle.title}
              </h1>
              {hasDescription && (
                <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground max-w-2xl">
                  {circle.description}
                </p>
              )}
            </div>

            {/* Properties Grid */}
            <div className="mt-8 space-y-5">
              {/* Lead / Assigned */}
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-0">
                <span className="w-32 shrink-0 text-[14px] text-muted-foreground">
                  Circle Lead
                </span>
                <Link
                  href={circleLead.muid ? `/profile/${circleLead.muid}` : "#"}
                  className="flex min-w-0 -space-x-1.5 hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <div className="relative h-7 w-7 rounded-full border-2 border-card bg-muted overflow-hidden">
                    <RemoteImage
                      src={circleLead.profile_pic}
                      alt={circleLead.full_name}
                      fill
                      sizes="28px"
                      className="object-cover"
                      fallback={
                        <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-muted-foreground">
                          {circleLead.full_name.charAt(0)}
                        </div>
                      }
                    />
                  </div>
                  <span className="ml-3 min-w-0 truncate text-[14px] font-semibold text-foreground self-center hover:text-primary transition-colors">
                    {circleLead.full_name}
                  </span>
                </Link>
              </div>

              {/* Tags / Metrics */}
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-0">
                <span className="w-32 shrink-0 text-[14px] text-muted-foreground">
                  Metrics
                </span>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">Rank #{circle.rank ?? 0}</Badge>
                  <Badge variant="warning">
                    {(circle.total_karma ?? 0).toLocaleString("en-IN")} karma
                  </Badge>
                  <Badge
                    variant="secondary"
                    className={cn("max-w-full", clusterStyle?.chipClass)}
                  >
                    <span className="truncate">{circle.ig}</span>
                  </Badge>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-6">
              <h2 className="text-lg font-semibold text-foreground">
                Meetings
              </h2>
              {permissions.canCreateMeeting && (
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  onClick={() => setShowCreateMeetingModal(true)}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Schedule meeting
                </Button>
              )}
            </div>

            <div className="mt-4">
              {/* Next-meetup suggestion banner — shown when recurring but nothing scheduled yet */}
              {permissions.canCreateMeeting &&
                circle.next_meetup &&
                !circle.next_meetup.is_scheduled &&
                circle.next_meetup.meet_time && (
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Repeat className="h-4 w-4 shrink-0 text-primary" />
                      <div>
                        <p className="text-[13px] font-semibold text-foreground">
                          Next suggested meeting
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatShortDate(circle.next_meetup.meet_time)}
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={() => setShowCreateMeetingModal(true)}
                      className="shrink-0"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Schedule
                    </Button>
                  </div>
                )}

              {meetings && meetings.length > 0 ? (
                <div className="space-y-4">
                  {meetings.map((meeting) => {
                    const isRsvpd =
                      meeting.is_rsvp !== undefined
                        ? Boolean(meeting.is_rsvp)
                        : rsvpdMeetingIds.has(meeting.id);
                    const meetingWithRsvp = { ...meeting, is_rsvp: isRsvpd };

                    return (
                      <MeetingCard
                        key={meeting.id}
                        meeting={meetingWithRsvp}
                        onRsvp={handleRsvp}
                        onRemoveRsvp={handleRemoveRsvp}
                        onCancelRsvp={handleCancelRsvp}
                        isRsvpLoading={pendingRsvpMeetingIds.has(meeting.id)}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl bg-muted border border-border border-dashed px-6 py-10 text-center">
                  <Calendar className="mb-2 h-8 w-8 text-muted-foreground/40" />
                  <p className="text-sm font-medium text-foreground">
                    No meetings yet
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Schedule a meeting to get started
                  </p>
                  {permissions.canCreateMeeting && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowCreateMeetingModal(true)}
                      className="mt-4"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Schedule Meeting
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ════ RIGHT COLUMN (Sidebar) ════ */}
        <div className="w-full lg:w-[320px] shrink-0 space-y-6">
          {/* ── Members Card ── */}
          <div className="flex w-full flex-col rounded-2xl border border-border bg-card p-4 sm:p-6">
            <h2 className="mb-4 text-base font-semibold text-foreground">
              Members
            </h2>

            <MemberList
              circleId={circleId}
              permissions={permissions}
              onInviteClick={handleFocusInviteInput}
            />
          </div>

          {/* ── Single Unified Invitations & Requests Manager Card ── */}
          {permissions.canSendInvites && (
            <InviteManagerCard circleId={circleId} permissions={permissions} />
          )}

          {/* ── Admin Actions ── */}
          {permissions.canTransferLead && (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => setShowTransferLeadModal(true)}
            >
              <Crown />
              Transfer lead
            </Button>
          )}

          {permissions.canDeleteCircle && (
            <div className="w-full rounded-2xl bg-card p-4 sm:p-6 border border-destructive/20 flex flex-col items-center justify-between sm:flex-row gap-4">
              <div className="flex min-w-0 flex-1 flex-col text-center sm:text-left">
                <span className="text-[14px] font-semibold text-foreground">
                  Delete Circle
                </span>
                <p className="text-[12px] text-muted-foreground">
                  This action is permanent and cannot be undone.
                </p>
              </div>
              <div className="shrink-0 w-full sm:w-auto mt-2 sm:mt-0">
                <DeleteCircleButton
                  circleId={circleId}
                  circleName={circle.title}
                />
              </div>
            </div>
          )}

          {permissions.role === "member" && (
            <div className="w-full rounded-2xl bg-card p-4 sm:p-6 border border-border flex flex-col items-center justify-between sm:flex-row gap-4">
              <div className="flex min-w-0 flex-1 flex-col text-center sm:text-left">
                <span className="text-[14px] font-semibold text-foreground">
                  Leave Circle
                </span>
                <p className="text-[12px] text-muted-foreground">
                  You will need to request to join again to rejoin.
                </p>
              </div>
              <div className="shrink-0 w-full sm:w-auto mt-2 sm:mt-0">
                <LeaveCircleButton
                  circleId={circleId}
                  circleName={circle.title}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {circle && (
        <>
          <EditCircleModal
            circle={circle}
            open={showEditModal}
            onOpenChange={setShowEditModal}
          />
          <CreateMeetingModal
            circleId={circleId}
            open={showCreateMeetingModal}
            onOpenChange={setShowCreateMeetingModal}
            suggestedMeetTime={
              circle.next_meetup && !circle.next_meetup.is_scheduled
                ? (circle.next_meetup.meet_time as string | undefined)
                : undefined
            }
          />
          {permissions.canTransferLead && (
            <TransferLeadModal
              circleId={circleId}
              open={showTransferLeadModal}
              onOpenChange={setShowTransferLeadModal}
            />
          )}
        </>
      )}
    </div>
  );
}
