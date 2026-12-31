"use client";

import Link from "next/link";
import { useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatShortDate } from "@/lib/datetime";
import type { CampusLeaderboardItem } from "../types";
import { LevelBadge } from "@/features/shared";

interface MemberSheetProps {
  /** The member to show, or null when closed. */
  member: CampusLeaderboardItem | null;
  onClose: () => void;
  onNominate: (member: CampusLeaderboardItem) => void;
}

export function MemberSheet({ member, onClose, onNominate }: MemberSheetProps) {
  // Keeps the details on screen while the panel slides away.
  const lastMember = useRef(member);
  if (member) lastMember.current = member;
  const shown = member ?? lastMember.current;

  return (
    <Sheet open={member !== null} onOpenChange={(open) => !open && onClose()}>
      {shown && (
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <Avatar className="size-20">
              <AvatarImage
                src={shown.profilePic ?? undefined}
                alt=""
                className="object-cover"
              />
              <AvatarFallback className="bg-brand-blue/10 text-2xl font-bold text-brand-blue">
                {shown.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <SheetTitle className="font-display text-2xl font-bold wrap-anywhere">
              {shown.name}
            </SheetTitle>
            <SheetDescription>{shown.muid}</SheetDescription>
          </SheetHeader>

          <dl className="grid grid-cols-2 gap-4 px-4 text-sm">
            {[
              { label: "Karma", value: shown.karma.toLocaleString() },
              { label: "Rank", value: `#${shown.rank}` },
              { label: "Level", value: <LevelBadge level={shown.level} /> },
              { label: "Status", value: shown.alumni ? "Alumni" : "Student" },
              { label: "Department", value: shown.department || "-" },
              { label: "Cluster", value: shown.cluster },
              { label: "Graduation Year", value: shown.graduationYear || "-" },
              { label: "Interest Groups", value: shown.igCount },
              { label: "Joined", value: formatShortDate(shown.joinDate) },
              {
                label: "Last karma earned",
                value: formatShortDate(shown.lastKarmaGained),
              },
            ].map(({ label, value }) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-0.5 font-semibold text-foreground wrap-anywhere">
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <SheetFooter>
            <Button asChild>
              <Link href={`/profile/${shown.muid}`} prefetch={false}>
                Open profile
              </Link>
            </Button>
            {!shown.alumni && (
              <Button variant="outline" onClick={() => onNominate(shown)}>
                Nominate as Campus Mentor
              </Button>
            )}
          </SheetFooter>
        </SheetContent>
      )}
    </Sheet>
  );
}
