/**
 * Circle Detail Component
 *
 * 📍 src/features/learning-circle/components/circle-detail.tsx
 *
 * One circle: what it is, its numbers, the next meeting, then meetings,
 * members and invites in tabs, with the lead and the circle's own actions in
 * the sidebar.
 */

"use client";

import { Crown, Edit, Plus } from "lucide-react";
import { useState } from "react";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  isNotFoundError,
  QueryErrorState,
} from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatPanel } from "@/components/ui/stat-panel";
import { StateDisplay } from "@/components/ui/state-display";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getClusterStyle } from "@/features/interest-groups/lib/cluster";
import { useInterestGroupsList } from "@/features/profile";
import { formatShortDate } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import {
  useCircleDetail,
  useCircleMembers,
  useCirclePermissions,
  useIsCirclePendingJoin,
} from "../hooks";
import {
  CircleInvitesTable,
  InviteMemberDialog,
  useCircleInvites,
} from "./circle-invites";
import { MeetingRows, NextMeeting, useMeetingsOf } from "./circle-meetings";
import { LeadCard, MemberPreview, MembersTable } from "./circle-members";
import { JoinCircleButton } from "./circle-parts";
import { CreateMeetingModal } from "./create-meeting-modal";
import { DeleteCircleButton } from "./delete-circle-button";
import { EditCircleModal } from "./edit-circle-modal";
import { LeaveCircleButton } from "./leave-circle-button";
import { TransferLeadModal } from "./transfer-lead-modal";

type OpenDialog = "edit" | "meeting" | "transfer" | "invite" | null;

function CircleSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <Skeleton className="h-8 w-40 rounded-full" />
      <div className="space-y-2">
        <Skeleton className="h-9 w-64 max-w-full rounded-full" />
        <Skeleton className="h-5 w-48 rounded-full" />
      </div>
      <Skeleton className="h-28 rounded-3xl" />
      <Skeleton className="h-36 rounded-2xl" />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </div>
  );
}

export function CircleDetail({ circleId }: { circleId: string }) {
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null);
  const [tab, setTab] = useState("meetings");

  const { data: circle, isLoading, error, refetch } = useCircleDetail(circleId);
  const { data: igData } = useInterestGroupsList();
  const { data: members } = useCircleMembers(circleId);
  const meetings = useMeetingsOf(circleId);
  const isPendingJoinHook = useIsCirclePendingJoin(circleId);
  const permissions = useCirclePermissions(circle ?? undefined, members);
  const invites = useCircleInvites(circleId, permissions.canSendInvites);

  if (isLoading) return <CircleSkeleton />;

  if (!circle) {
    return (
      <div className="space-y-4">
        <BackLink href="/dashboard/learning-circle">Learning Circles</BackLink>
        {error && !isNotFoundError(error) ? (
          <QueryErrorState
            title="This circle didn't load"
            error={error}
            onRetry={() => refetch()}
          />
        ) : (
          <StateDisplay
            variant="not-found"
            titleAs="h1"
            title="We can't find this circle"
            description="It may have been deleted, or the link is wrong."
          />
        )}
      </div>
    );
  }

  const status = ((circle as { status?: string }).status || "").toLowerCase();
  const isPendingJoin = status === "pending" || isPendingJoinHook;
  const cluster = getClusterStyle(
    igData?.interestGroup.find((ig) => ig.name === circle.ig)?.category,
  );
  const isLeading = permissions.role === "owner" || permissions.role === "lead";
  const memberList = members?.members ?? [];
  const lead =
    members?.owner ||
    memberList.find((member) => member.is_leader) ||
    circle.created_by;
  const leadKarma = memberList.find(
    (member) => member.muid === lead.muid,
  )?.ig_karma;
  const memberCount = circle.total_members ?? members?.members.length;
  const meetingCount = meetings.data?.length;
  const suggestedTime =
    circle.next_meetup && !circle.next_meetup.is_scheduled
      ? circle.next_meetup.meet_time
      : undefined;

  const dialogProps = (name: Exclude<OpenDialog, null>) => ({
    open: openDialog === name,
    onOpenChange: (open: boolean) => setOpenDialog(open ? name : null),
  });
  const scheduleButton = permissions.canCreateMeeting && (
    <Button type="button" onClick={() => setOpenDialog("meeting")}>
      <Plus />
      Schedule Meeting
    </Button>
  );

  return (
    <div className="w-full space-y-4">
      <BackLink href="/dashboard/learning-circle">Learning Circles</BackLink>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1 space-y-1.5">
          <h1 className="font-display text-2xl font-bold text-foreground wrap-anywhere sm:text-3xl">
            {circle.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {permissions.role && (
              <Badge variant="success">
                {isLeading ? "You lead this circle" : "Joined"}
              </Badge>
            )}
            <Badge
              variant="secondary"
              className={cn("max-w-full gap-1.5", cluster?.chipClass)}
            >
              {cluster && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    cluster.dotClass,
                  )}
                />
              )}
              <span className="truncate">{circle.ig}</span>
            </Badge>
            {circle.org && <span className="wrap-anywhere">{circle.org}</span>}
          </div>
          {circle.description && circle.description !== circle.title && (
            <p className="max-w-2xl text-sm text-muted-foreground wrap-anywhere">
              {circle.description}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {permissions.canEditCircle && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpenDialog("edit")}
            >
              <Edit />
              Edit
            </Button>
          )}
          {scheduleButton}
          {!permissions.role &&
            (isPendingJoin ? (
              <Button type="button" variant="secondary" disabled>
                Requested
              </Button>
            ) : (
              <JoinCircleButton circleId={circleId} title={circle.title}>
                Join Circle
              </JoinCircleButton>
            ))}
        </div>
      </header>

      <StatPanel
        label="Circle numbers"
        stats={[
          {
            label: "Rank",
            // The server sends 0 until the circle has been ranked.
            value: circle.rank ? `#${circle.rank}` : "Not ranked yet",
          },
          {
            label: "Karma",
            value: (circle.total_karma ?? 0).toLocaleString("en-IN"),
          },
          { label: "Members", value: memberCount?.toLocaleString() ?? "—" },
          { label: "Meetings", value: meetingCount?.toLocaleString() ?? "—" },
        ]}
      />

      {meetings.next && <NextMeeting meeting={meetings.next} />}

      {permissions.canCreateMeeting && suggestedTime && (
        <Card className="flex-row flex-wrap items-center justify-between gap-3 rounded-2xl p-4 shadow-none">
          <div>
            <h2 className="font-bold text-foreground">
              Next suggested meeting
            </h2>
            <p className="text-sm text-muted-foreground">
              {formatShortDate(suggestedTime)}
            </p>
          </div>
          <Button type="button" onClick={() => setOpenDialog("meeting")}>
            Use this time
          </Button>
        </Card>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Tabs value={tab} onValueChange={setTab} className="min-w-0 gap-4">
          <TabsList className="max-w-full justify-start overflow-x-auto">
            <TabsTrigger value="meetings">
              Meetings
              {meetingCount !== undefined &&
                ` (${meetingCount.toLocaleString()})`}
            </TabsTrigger>
            <TabsTrigger value="members">
              Members
              {memberCount !== undefined &&
                ` (${memberCount.toLocaleString()})`}
            </TabsTrigger>
            {permissions.canSendInvites && (
              <TabsTrigger value="invites">
                Invitations & Requests
                {!invites.isLoading &&
                  ` (${invites.rows.length.toLocaleString()})`}
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="meetings">
            {meetings.isLoading ? (
              <Skeleton className="h-80 rounded-2xl" />
            ) : meetings.isError ? (
              <QueryErrorState
                title="Meetings didn't load"
                error={meetings.error}
                onRetry={() => meetings.refetch()}
              />
            ) : meetings.others.length > 0 ? (
              <MeetingRows meetings={meetings.others} />
            ) : (
              <StateDisplay
                variant="no-events"
                size="sm"
                className="rounded-2xl border border-border bg-card"
                title={meetings.next ? "No other meetings" : "No meetings yet"}
                description={
                  meetings.next
                    ? "The next one is at the top of this page."
                    : permissions.canCreateMeeting
                      ? "Schedule the first one so members can RSVP."
                      : permissions.role
                        ? "The lead hasn't scheduled one yet."
                        : "Join to hear about the first one."
                }
                action={!meetings.next && scheduleButton}
              />
            )}
          </TabsContent>

          <TabsContent value="members">
            <MembersTable circleId={circleId} permissions={permissions} />
          </TabsContent>

          {permissions.canSendInvites && (
            <TabsContent value="invites">
              <CircleInvitesTable
                circleId={circleId}
                {...invites}
                onInvite={() => setOpenDialog("invite")}
              />
            </TabsContent>
          )}
        </Tabs>

        <aside className="space-y-4">
          <LeadCard
            name={lead.full_name}
            muid={lead.muid}
            picture={lead.profile_pic}
            detail={
              leadKarma === undefined
                ? "Lead"
                : `Lead · ${leadKarma.toLocaleString()} karma`
            }
          />

          {/* The Members tab already lists everyone. */}
          {tab !== "members" &&
            (memberList.length > 0 || permissions.canSendInvites) && (
              <Card className="gap-2 rounded-2xl p-4 shadow-none">
                <h2 className="font-bold text-foreground">
                  Members ({memberCount?.toLocaleString() ?? "—"})
                </h2>
                {/* The person in the card above isn't repeated here. */}
                <MemberPreview
                  members={memberList.filter(({ muid }) => muid !== lead.muid)}
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setTab("members")}
                  >
                    See all
                  </Button>
                  {permissions.canSendInvites && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setOpenDialog("invite")}
                    >
                      Invite Member
                    </Button>
                  )}
                </div>
              </Card>
            )}

          {(permissions.canTransferLead ||
            permissions.canDeleteCircle ||
            permissions.role === "member") && (
            <Card className="gap-3 rounded-2xl p-4 shadow-none">
              <h2 className="font-bold text-foreground">Manage circle</h2>
              <div className="flex flex-wrap gap-2">
                {permissions.canTransferLead && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setOpenDialog("transfer")}
                  >
                    <Crown />
                    Transfer lead
                  </Button>
                )}
                {permissions.canDeleteCircle && (
                  <DeleteCircleButton
                    circleId={circleId}
                    circleName={circle.title}
                  />
                )}
                {permissions.role === "member" && (
                  <LeaveCircleButton
                    circleId={circleId}
                    circleName={circle.title}
                  />
                )}
              </div>
            </Card>
          )}
        </aside>
      </div>

      <EditCircleModal circle={circle} {...dialogProps("edit")} />
      <CreateMeetingModal
        circleId={circleId}
        suggestedMeetTime={suggestedTime}
        {...dialogProps("meeting")}
      />
      {permissions.canSendInvites && (
        <InviteMemberDialog circleId={circleId} {...dialogProps("invite")} />
      )}
      {permissions.canTransferLead && (
        <TransferLeadModal circleId={circleId} {...dialogProps("transfer")} />
      )}
    </div>
  );
}
