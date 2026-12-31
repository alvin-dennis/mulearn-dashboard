"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { MuidSearchInput } from "@/components/ui/muid-search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StateDisplay } from "@/components/ui/state-display";
import { CardPager, useCardPages } from "@/features/shared";
import {
  type GroupDraft,
  TEAM_ROLES,
  type TeamPerson,
  type TeamRole,
} from "../../lib/group-draft";

const ROLES = Object.keys(TEAM_ROLES) as TeamRole[];

interface PeopleCardProps {
  draft: GroupDraft;
  onChange: (change: Partial<GroupDraft>) => void;
}

export function PeopleCard({ draft, onChange }: PeopleCardProps) {
  const [isAdding, setIsAdding] = useState(false);

  const people = [
    ...ROLES.flatMap((role) =>
      draft[role].map((person) => ({
        key: `${role}-${person.muid}`,
        name: person.name,
        picture: person.picture,
        role: TEAM_ROLES[role] as string,
        onRemove: () =>
          onChange({
            [role]: draft[role].filter(({ muid }) => muid !== person.muid),
          }),
      })),
    ),
    ...draft.peopleToFollow.map((person) => ({
      key: person.key,
      name: person.name,
      picture: null,
      role: "To follow",
      onRemove: () =>
        onChange({
          peopleToFollow: draft.peopleToFollow.filter(
            ({ key }) => key !== person.key,
          ),
        }),
    })),
  ];
  const { visible, pager } = useCardPages(people, 5);

  return (
    <Card id="people" className="scroll-mt-20 gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>People</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {people.length === 0 ? (
          <StateDisplay
            variant="no-results"
            size="sm"
            className="py-2"
            title="No people yet"
            description="Add the leads, mentors and think tank."
          />
        ) : (
          <ul className="divide-y divide-border rounded-2xl border border-border px-3">
            {visible.map((person) => (
              <li key={person.key} className="flex items-center gap-3 py-2.5">
                <Avatar className="size-9">
                  <AvatarImage
                    src={person.picture ?? undefined}
                    alt=""
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-brand-blue/10 text-xs font-bold text-brand-blue">
                    {person.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold wrap-anywhere">
                    {person.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{person.role}</p>
                </div>
                <Button
                  type="button"
                  variant="plain-destructive"
                  size="sm"
                  onClick={person.onRemove}
                >
                  Remove<span className="sr-only"> {person.name}</span>
                </Button>
              </li>
            ))}
          </ul>
        )}
        <CardPager {...pager} label="people" />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsAdding(true)}
        >
          Add person
        </Button>
      </CardContent>

      {isAdding && (
        <AddPersonDialog
          draft={draft}
          onAdd={(role, person) =>
            onChange({ [role]: [...draft[role], person] })
          }
          onClose={() => setIsAdding(false)}
        />
      )}
    </Card>
  );
}

function AddPersonDialog({
  draft,
  onAdd,
  onClose,
}: {
  draft: GroupDraft;
  onAdd: (role: TeamRole, person: TeamPerson) => void;
  onClose: () => void;
}) {
  const [role, setRole] = useState<TeamRole>("leads");

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add person</DialogTitle>
          <DialogDescription>
            They join the group&apos;s team after you save the page.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="team-role">Role</Label>
            <Select
              value={role}
              onValueChange={(value) => setRole(value as TeamRole)}
            >
              <SelectTrigger id="team-role" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((value) => (
                  <SelectItem key={value} value={value}>
                    {TEAM_ROLES[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">Person</p>
            <MuidSearchInput
              placeholder="Search users by muid…"
              searchOptions={{
                excludedMuids: draft[role].map(({ muid }) => muid),
              }}
              onSelectUser={(user) => {
                onAdd(role, {
                  muid: user.muid,
                  name: user.full_name,
                  picture: user.profile_pic,
                });
                onClose();
              }}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
