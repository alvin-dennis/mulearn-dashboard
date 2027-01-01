"use client";

import { useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useMemo, useState } from "react";
import { apiClient, endpoints } from "@/api";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { StateDisplay } from "@/components/ui/state-display";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CardPager, useCardPages } from "@/features/shared";
import { useNavigationGuard } from "@/hooks/use-navigation-guard";
import { ROLES } from "@/lib/auth/roles";
import {
  historyTimestamp,
  useAdminFeature,
  useDeleteEvent,
  useEventAnalytics,
  useManageEventDetail,
  useOrganizerOptions,
} from "../hooks";
import { approvalContextFor, canApproveStatus } from "../lib/events.policy";
import type { EventDetailManage, ManageEventDetailViewProps } from "../types";
import { EventAboutSection } from "./event-about-section";
import {
  EventAnalyticsCard,
  EventAnalyticsPanel,
} from "./event-analytics-panel";
import { ApprovalActions, ApprovalSteps } from "./event-approval";
import { EventDetailSkeleton } from "./event-detail-skeleton";
import { EventDetailsCard } from "./event-details-card";
import { SwitchRow } from "./event-form-fields";
import { EventHeader } from "./event-header";
import { EventHistory } from "./event-history";
import { EventInlineEditForm } from "./event-inline-edit-form";
import {
  EventPeopleCard,
  PersonImage,
  toCoOwner,
  toPartner,
} from "./event-people-cards";
import {
  CollaboratorsPanel,
  CoOwnersPanel,
  ManagePeopleCard,
} from "./event-people-panels";
import { EventStatusBadge } from "./event-status-badge";
import { EventTasksSection } from "./event-tasks-section";
import { EventLocationCard } from "./event-venue-section";

const BACK_HREF = "/dashboard/manage-events";
const SHORT_HISTORY = 3;
const SHORT_PEOPLE = 4;

function AsideCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Card className="gap-3 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle className="text-base">
          <h2>{title}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">{children}</CardContent>
    </Card>
  );
}

/** Who can edit the event: its owner, co-owners and partners. */
function PeopleAccessCard({
  event,
  onManage,
}: {
  event: EventDetailManage;
  onManage: () => void;
}) {
  const owner = event.created_by;
  const people = [
    ...(owner
      ? [
          {
            id: owner.id,
            name: owner.full_name,
            detail: "Owner",
            image: owner.profile_pic,
            isPartner: false,
          },
        ]
      : []),
    ...event.co_owners.map(toCoOwner),
    ...event.collaborators.map(toPartner),
  ];

  return (
    <AsideCard title="People Access">
      <ul className="divide-y divide-border rounded-2xl border border-border px-3">
        {people.slice(0, SHORT_PEOPLE).map((person) => (
          <li key={person.id} className="flex items-center gap-3 py-3">
            <PersonImage person={person} />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground wrap-anywhere">
                {person.name}
              </p>
              <p className="text-xs text-muted-foreground wrap-anywhere">
                {person.detail}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <Button type="button" variant="outline" size="sm" onClick={onManage}>
        Manage people
        {people.length > SHORT_PEOPLE && ` (${people.length})`}
      </Button>
    </AsideCard>
  );
}

export function ManageEventDetailView({ eventId }: ManageEventDetailViewProps) {
  const router = useRouter();
  const [tab, setTab] = useState("details");
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isDiscardOpen, setIsDiscardOpen] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  // A new key starts the form again from the saved event.
  const [formKey, setFormKey] = useState(0);

  useNavigationGuard(isDirty);

  const {
    data: event,
    isLoading,
    error,
    refetch,
  } = useManageEventDetail(eventId);
  // Organiser engagement (RSVPs, attendance, satisfaction); hidden on 403.
  const { data: analytics } = useEventAnalytics(eventId);

  const { data: userInfo } = useQuery({
    queryKey: ["user", "info", "events-manage"],
    queryFn: () => apiClient.get<Record<string, unknown>>(endpoints.user.info),
  });
  const viewerRoles = Array.isArray(userInfo?.roles)
    ? (userInfo.roles as string[])
    : [];
  const isStaff = (userInfo?.is_staff as boolean | undefined) ?? false;
  const isAdmin = isStaff || viewerRoles.includes(ROLES.ADMIN);

  // Company events are approved by the company's owner/co-admins; the
  // organizer options list exactly the companies this viewer can act for.
  const isCompanyEvent =
    (event?.organizer.type ?? event?.organizer.organiser_type) === "company";
  const { data: organizerOptions } = useOrganizerOptions(isCompanyEvent);
  const manageableCompanyOrgIds = useMemo(
    () => (organizerOptions?.can_create_as_company ?? []).map((c) => c.id),
    [organizerOptions],
  );

  const deleteEvent = useDeleteEvent(eventId);
  const adminFeature = useAdminFeature(eventId);

  const history = useMemo(
    () =>
      [...(event?.edit_history ?? [])].sort(
        (a, b) =>
          new Date(historyTimestamp(b)).getTime() -
          new Date(historyTimestamp(a)).getTime(),
      ),
    [event],
  );
  const { visible: visibleHistory, pager } = useCardPages(history, 10);

  const backLink = <BackLink href={BACK_HREF}>Edit Events</BackLink>;

  if (isLoading) return <EventDetailSkeleton />;

  if (!event) {
    return (
      <div className="w-full space-y-6">
        {backLink}
        <QueryErrorState
          title="We couldn't load this event"
          error={error}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  // Can the viewer act at THIS event's current approval stage?
  const canApprove = canApproveStatus(
    event.status,
    viewerRoles,
    isStaff,
    approvalContextFor(event.organizer, manageableCompanyOrgIds),
  );
  const isCancelled = event.status === "cancelled";
  const peopleCount = event.co_owners.length + event.collaborators.length;

  const restartForm = () => {
    setIsDirty(false);
    setFormKey((key) => key + 1);
  };

  const analyticsCard = analytics && (
    <EventAnalyticsCard analytics={analytics} userLimit={event.user_limit} />
  );
  const historyCard = (
    <AsideCard title="Edit History">
      {history.length === 0 ? (
        <StateDisplay
          variant="no-results"
          size="sm"
          title="No edit history yet"
          description="Changes to this event will appear here."
        />
      ) : (
        <>
          <EventHistory entries={history.slice(0, SHORT_HISTORY)} isShort />
          {history.length > SHORT_HISTORY && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setTab("activity")}
            >
              See all {history.length}
            </Button>
          )}
        </>
      )}
    </AsideCard>
  );

  return (
    <div className="w-full space-y-6">
      {backLink}

      <EventHeader
        event={event}
        status={<EventStatusBadge status={event.status} />}
        action={
          <>
            <Button variant="outline" asChild>
              <Link href={`/dashboard/events/${event.id}`}>
                View public page
              </Link>
            </Button>
            <ApprovalActions
              event={event}
              canApprove={canApprove}
              // Company events always go to review first, so only admins
              // publish directly.
              canSelfPublish={isAdmin}
            />
          </>
        }
      />

      <ApprovalSteps event={event} canApprove={canApprove} />

      <Tabs value={tab} onValueChange={setTab} className="gap-5">
        <TabsList className="justify-start overflow-x-auto">
          <TabsTrigger value="details">Details</TabsTrigger>
          {!isCancelled && (
            <TabsTrigger value="people">
              People ({peopleCount.toLocaleString()})
            </TabsTrigger>
          )}
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="activity">
            Activity ({history.length.toLocaleString()})
          </TabsTrigger>
        </TabsList>

        {/* Stays on the page, so unsaved changes survive a look at another tab. */}
        <TabsContent
          value="details"
          forceMount
          className="space-y-5 data-[state=inactive]:hidden"
        >
          {isCancelled ? (
            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
              <div className="min-w-0 space-y-5">
                <EventAboutSection description={event.description} />
                <EventDetailsCard event={event} />
              </div>
              <aside className="min-w-0 space-y-5">
                {analyticsCard}
                <EventPeopleCard event={event} />
                {historyCard}
              </aside>
            </div>
          ) : (
            <EventInlineEditForm
              key={formKey}
              event={event}
              onSave={async () => {
                await refetch();
                restartForm();
              }}
              onDiscard={() => setIsDiscardOpen(true)}
              onDirtyChange={setIsDirty}
              featureSwitch={
                isAdmin ? (
                  <SwitchRow
                    icon={Star}
                    title="Feature on homepage"
                    description="Shown in the events banner. Saves right away."
                    checked={event.is_featured}
                    onCheckedChange={(checked) => adminFeature.mutate(checked)}
                    disabled={adminFeature.isPending}
                  />
                ) : undefined
              }
              renderAside={(settings) => (
                <>
                  {analyticsCard}
                  {settings}
                  <PeopleAccessCard
                    event={event}
                    onManage={() => setTab("people")}
                  />
                  {historyCard}
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => setIsCancelOpen(true)}
                  >
                    Cancel Event
                  </Button>
                </>
              )}
            />
          )}

          <EventTasksSection tasks={event.linked_tasks} />
          {!isCancelled && <ManagePeopleCard event={event} />}
          <EventLocationCard venue={event.venue} />
        </TabsContent>

        <TabsContent value="people">
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <CoOwnersPanel eventId={eventId} />
            <CollaboratorsPanel eventId={eventId} />
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <EventAnalyticsPanel
            interestCount={event.interest_count}
            analytics={analytics}
          />
        </TabsContent>

        <TabsContent value="activity">
          <AsideCard title="Edit History">
            {history.length === 0 ? (
              <StateDisplay
                variant="no-results"
                title="No edit history yet"
                description="Changes to this event will appear here."
              />
            ) : (
              <>
                <EventHistory entries={visibleHistory} />
                <CardPager label="history" {...pager} />
              </>
            )}
          </AsideCard>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={isCancelOpen}
        onOpenChange={setIsCancelOpen}
        variant="destructive"
        title={`Cancel "${event.title}"?`}
        description={
          event.interest_count > 0
            ? `${event.interest_count.toLocaleString()} interested people will see it as cancelled. This can't be undone.`
            : "This can't be undone."
        }
        cancelLabel="Keep event"
        confirmLabel="Cancel event"
        isPending={deleteEvent.isPending}
        onConfirm={() =>
          deleteEvent.mutate(undefined, {
            onSuccess: () => {
              setIsCancelOpen(false);
              router.push(BACK_HREF);
            },
          })
        }
      />

      <ConfirmDialog
        open={isDiscardOpen}
        onOpenChange={setIsDiscardOpen}
        variant="destructive"
        title="Discard changes?"
        description="Your unsaved changes will be lost."
        cancelLabel="Keep editing"
        confirmLabel="Discard"
        onConfirm={() => {
          setIsDiscardOpen(false);
          restartForm();
        }}
      />
    </div>
  );
}
