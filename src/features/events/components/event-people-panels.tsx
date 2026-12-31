"use client";

import { type ReactNode, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { MuidSearchInput } from "@/components/ui/muid-search-input";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { CardPager, useCardPages } from "@/features/shared";
import {
  useAddCoOwner,
  useEventCollaborators,
  useEventCoOwners,
  useRemoveCollaborator,
  useRemoveCoOwner,
} from "../hooks";
import type { EventDetail } from "../types";
import {
  type Person,
  PersonImage,
  toCoOwner,
  toPartner,
} from "./event-people-cards";
import { EventSearch } from "./event-search";

/** Some servers wrap these lists in { data }. */
function toList<T>(value: T[] | { data?: T[] } | undefined): T[] {
  if (Array.isArray(value)) return value;
  return Array.isArray(value?.data) ? value.data : [];
}

const STATUS_VARIANTS: Record<string, "success" | "warning" | "destructive"> = {
  accepted: "success",
  pending: "warning",
  rejected: "destructive",
};

interface PeopleListProps {
  eventId: string;
  people: Person[];
  /** What is being paged, for screen readers. */
  label: string;
}

/** People ten at a time, each with a Remove button that asks first. */
function PeopleList({ eventId, people, label }: PeopleListProps) {
  const { visible, pager } = useCardPages(people, 10);
  const [selected, setSelected] = useState<Person | null>(null);
  const removeCoOwner = useRemoveCoOwner(eventId);
  const removeCollaborator = useRemoveCollaborator(eventId);
  const remove = selected?.isPartner ? removeCollaborator : removeCoOwner;

  return (
    <div className="space-y-3">
      <ul className="divide-y divide-border">
        {visible.map((person) => (
          <li key={person.id} className="flex items-center gap-3 py-3">
            <PersonImage person={person} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground wrap-anywhere">
                {person.name}
              </p>
              <p className="text-xs text-muted-foreground wrap-anywhere">
                {person.detail}
              </p>
              {person.rejectionReason && (
                <p className="mt-1 text-xs text-destructive wrap-anywhere">
                  {person.rejectionReason}
                </p>
              )}
            </div>
            {person.inviteStatus && (
              <Badge
                variant={STATUS_VARIANTS[person.inviteStatus] ?? "secondary"}
                className="capitalize"
              >
                {person.inviteStatus}
              </Badge>
            )}
            <Button
              type="button"
              size="sm"
              variant="plain-destructive"
              aria-label={`Remove ${person.name}`}
              onClick={() => setSelected(person)}
            >
              Remove
            </Button>
          </li>
        ))}
      </ul>
      <CardPager label={label} {...pager} />

      <ConfirmDialog
        open={selected !== null}
        onOpenChange={(open) => !open && setSelected(null)}
        variant="destructive"
        title={`Remove ${selected?.name ?? "this person"}?`}
        description={
          selected?.isPartner
            ? "They will no longer be a collaborator on this event."
            : "They will no longer be able to edit this event."
        }
        confirmLabel="Remove"
        isPending={remove.isPending}
        onConfirm={() => {
          if (!selected) return;
          remove.mutate(selected.id, { onSuccess: () => setSelected(null) });
        }}
      />
    </div>
  );
}

function PeopleSkeleton() {
  return (
    <div className="space-y-4">
      {["a", "b", "c", "d"].map((key) => (
        <div key={key} className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
          <Skeleton className="h-8 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}

interface PanelProps extends PeopleListProps {
  title: string;
  /** The search that adds someone. */
  search: ReactNode;
  query: {
    isLoading: boolean;
    isError: boolean;
    error: unknown;
    refetch: () => unknown;
  };
}

function Panel({ title, search, query, ...list }: PanelProps) {
  return (
    <Card className="gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle className="text-base">
          <h2>
            {title}
            {list.people.length > 0 && ` (${list.people.length})`}
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {search}
        {query.isLoading ? (
          <PeopleSkeleton />
        ) : query.isError ? (
          <QueryErrorState
            title={`We couldn't load ${list.label}`}
            error={query.error}
            onRetry={() => query.refetch()}
          />
        ) : list.people.length === 0 ? (
          <StateDisplay
            variant="no-results"
            size="sm"
            title={`No ${list.label} yet`}
            description="Search above to add one."
          />
        ) : (
          <PeopleList {...list} />
        )}
      </CardContent>
    </Card>
  );
}

export function CoOwnersPanel({ eventId }: { eventId: string }) {
  const query = useEventCoOwners(eventId);
  const addCoOwner = useAddCoOwner(eventId);

  return (
    <Panel
      eventId={eventId}
      title="Co-Owners"
      label="co-owners"
      people={toList(query.data).map(toCoOwner)}
      query={query}
      search={
        <MuidSearchInput
          placeholder="Search by name or muid..."
          onSelectUser={(user) => {
            if (user.id) addCoOwner.mutate({ user_id: user.id });
          }}
        />
      }
    />
  );
}

export function CollaboratorsPanel({ eventId }: { eventId: string }) {
  const query = useEventCollaborators(eventId);

  return (
    <Panel
      eventId={eventId}
      title="Collaborators"
      label="collaborators"
      people={toList(query.data).map(toPartner)}
      query={query}
      search={<EventSearch mode="invite" eventId={eventId} />}
    />
  );
}

/** Everyone who said yes, with Remove on each. */
export function ManagePeopleCard({ event }: { event: EventDetail }) {
  const people = [
    ...event.collaborators
      .filter((collab) => collab.invite_status === "accepted")
      .map((collab) => ({ ...toPartner(collab), inviteStatus: undefined })),
    ...event.co_owners.map(toCoOwner),
  ];
  if (people.length === 0) return null;

  return (
    <Card className="gap-2 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle className="text-base">
          <h2>Partners and Co-Owners</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <PeopleList
          eventId={event.id}
          people={people}
          label="partners and co-owners"
        />
      </CardContent>
    </Card>
  );
}
