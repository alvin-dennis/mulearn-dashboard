"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { RemoteImage } from "@/components/ui/remote-image";
import { cn, resolveMediaUrl } from "@/lib/utils";
import { formatScopeLabel, getOrganizerName } from "../lib/event-display";
import type { EventCollaborator, EventCoOwner, EventDetail } from "../types";

const VISIBLE_PEOPLE = 6;

export interface Person {
  id: string;
  name: string;
  detail: string;
  image?: string | null;
  isPartner: boolean;
  /** Partners only: whether they accepted, and why if they didn't. */
  inviteStatus?: string | null;
  rejectionReason?: string | null;
}

export function toPartner(collab: EventCollaborator): Person {
  const detail = collab.entity_detail as {
    name?: string;
    title?: string;
    logo?: string | null;
  } | null;
  return {
    id: collab.id,
    name:
      detail?.name ??
      detail?.title ??
      collab.ig?.name ??
      collab.campus?.title ??
      collab.campus?.name ??
      collab.company?.title ??
      collab.company?.name ??
      "Collaborator",
    detail:
      collab.role_label ||
      formatScopeLabel(collab.entity_type.replace("collab_", "")),
    image:
      detail?.logo ??
      collab.ig?.icon ??
      collab.ig?.logo ??
      collab.campus?.logo ??
      collab.company?.logo,
    isPartner: true,
    inviteStatus: collab.invite_status,
    rejectionReason: collab.rejection_reason,
  };
}

export function toCoOwner(item: EventCoOwner): Person {
  const { user } = item;
  const muid = user?.muid || item.muid;
  const picture =
    user?.profile_pic ||
    user?.profile_picture ||
    user?.avatar ||
    item.profile_pic ||
    item.profile_picture ||
    item.avatar;
  return {
    id: item.id,
    name: user?.full_name || item.full_name || "Co-Owner",
    detail: muid ? `Co-Owner · ${muid}` : "Co-Owner",
    image: resolveMediaUrl(picture) ?? picture,
    isPartner: false,
  };
}

export function PersonImage({
  person,
}: {
  person: Pick<Person, "name" | "image" | "isPartner">;
}) {
  return (
    <div
      className={cn(
        "relative size-10 shrink-0 overflow-hidden bg-brand-blue/10",
        person.isPartner ? "rounded-xl" : "rounded-full",
      )}
    >
      <RemoteImage
        src={person.image}
        alt=""
        fill
        sizes="40px"
        className="object-cover"
        fallback={
          <span className="flex size-full items-center justify-center text-sm font-bold text-brand-blue">
            {person.name.slice(0, 2).toUpperCase()}
          </span>
        }
      />
    </div>
  );
}

export function EventOrganizerCard({ event }: { event: EventDetail }) {
  const { organizer } = event;
  const type = organizer.type ?? organizer.organiser_type;
  const name = getOrganizerName(organizer);
  const logo =
    organizer.ig?.logo ??
    organizer.campus?.logo ??
    organizer.company?.logo ??
    "/images/mulearn-logo-small.jpg";

  return (
    <Card className="gap-3 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle className="text-base">
          <h2>Organizer</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-3 rounded-xl border border-border p-3">
          <PersonImage person={{ name, image: logo, isPartner: true }} />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground wrap-anywhere">
              {name}
            </p>
            {type && type !== "admin" && (
              <p className="text-xs text-muted-foreground">
                {formatScopeLabel(type)}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function EventPeopleCard({ event }: { event: EventDetail }) {
  const people = [
    ...event.collaborators
      .filter((collab) => collab.invite_status === "accepted")
      .map(toPartner),
    ...(event.co_owners ?? []).map(toCoOwner),
  ];
  if (people.length === 0) return null;

  return (
    <Card className="gap-3 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle className="text-base">
          <h2>Partners and Co-Owners</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2" aria-hidden="true">
          {people.slice(0, VISIBLE_PEOPLE).map((person) => (
            <PersonImage key={person.id} person={person} />
          ))}
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              See all {people.length}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Partners and Co-Owners</DialogTitle>
            </DialogHeader>
            <ul className="min-h-0 divide-y divide-border overflow-y-auto">
              {people.map((person) => (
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
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
