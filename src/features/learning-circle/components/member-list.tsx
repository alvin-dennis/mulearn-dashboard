/**
 * Member List Component
 *
 * 📍 src/features/learning-circle/components/member-list.tsx
 *
 * The circle's members with their karma, plus invite and remove for leads.
 */

"use client";

import { Crown, Plus, UserMinus, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RemoteImage } from "@/components/ui/remote-image";
import { Spinner } from "@/components/ui/spinner";
import { useUserInfo } from "@/features/auth";
import {
  type CirclePermissions,
  useCircleMembers,
  useRemoveMember,
} from "../hooks";
import type { CircleMember } from "../schemas";

interface MemberListProps {
  circleId: string;
  permissions: CirclePermissions;
  onInviteClick?: () => void;
}

export function MemberList({
  circleId,
  permissions,
  onInviteClick,
}: MemberListProps) {
  const { data: membersData, isLoading } = useCircleMembers(circleId);
  const { data: userInfo } = useUserInfo();
  const removeMember = useRemoveMember(circleId);
  const [memberToKick, setMemberToKick] = useState<CircleMember | null>(null);
  const members = membersData?.members ?? [];

  const handleConfirmKick = () => {
    if (!memberToKick) return;
    removeMember.mutate(
      { muid: memberToKick.muid },
      { onSuccess: () => setMemberToKick(null) },
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping" />
          <Spinner className="relative h-6 w-6 text-primary" />
        </div>
      </div>
    );
  }

  if (!membersData || members.length === 0) {
    return (
      <div className="lc-fade-in flex flex-col items-center justify-center rounded-[16px] bg-muted px-8 py-14">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-card shadow-md">
          <Users className="h-5 w-5 text-primary" />
        </div>
        <p className="text-[14px] font-bold text-foreground">No members yet</p>
        <p className="mt-0.5 text-[13px] text-muted-foreground">
          Members will appear here once they join
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-3 gap-y-5 sm:grid-cols-1">
      {/* Invite Member Button acts as first list item */}
      {permissions.canSendInvites && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={onInviteClick}
        >
          <Plus />
          Invite member
        </Button>
      )}

      {members.map((member, index) => {
        const profileHref = member.muid ? `/profile/${member.muid}` : null;
        const karmaText = `${member.ig_karma?.toLocaleString() || 0} karma`;

        const cardContent = (
          <div className="flex items-center gap-3 min-w-0 pr-2">
            {/* Avatar */}
            <div className="relative h-10 w-10 shrink-0">
              <RemoteImage
                src={member.profile_pic}
                alt={member.full_name}
                fill
                sizes="40px"
                className="rounded-full object-cover ring-2 ring-card"
                fallback={
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
                    {member.full_name.charAt(0)}
                  </div>
                }
              />
              {member.is_leader && (
                <div
                  className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-warning ring-2 ring-card"
                  title="Circle Lead"
                >
                  <Crown className="h-[9px] w-[9px] text-primary-foreground" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold text-foreground leading-tight pb-0.5 group-hover:text-primary transition-colors">
                {member.full_name}
              </p>
              <p className="text-[12px] font-medium text-muted-foreground leading-tight flex items-center gap-1">
                {member.is_leader && (
                  <span className="font-bold text-warning">Lead • </span>
                )}
                <span>{karmaText}</span>
              </p>
            </div>
          </div>
        );

        const canKick =
          permissions.canManageMembers &&
          !member.is_leader &&
          member.muid !== userInfo?.muid;

        return (
          <div
            key={member.id}
            className="group flex min-w-0 items-center justify-between transition-all duration-200 lc-slide-up"
            style={{ animationDelay: `${index * 30}ms` }}
          >
            {profileHref ? (
              <Link
                href={profileHref}
                className="flex-1 min-w-0 cursor-pointer"
              >
                {cardContent}
              </Link>
            ) : (
              <div className="flex-1 min-w-0">{cardContent}</div>
            )}
            {canKick && (
              <Button
                type="button"
                variant="plain-destructive"
                size="icon-sm"
                onClick={() => setMemberToKick(member)}
                aria-label={`Remove ${member.full_name}`}
                title="Remove member"
              >
                <UserMinus />
              </Button>
            )}
          </div>
        );
      })}

      <Dialog
        open={memberToKick !== null}
        onOpenChange={(open) => !open && setMemberToKick(null)}
      >
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Remove {memberToKick?.full_name}?</DialogTitle>
            <DialogDescription>
              They will leave this circle and need to ask to join again.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setMemberToKick(null)}
              disabled={removeMember.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmKick}
              disabled={removeMember.isPending}
            >
              {removeMember.isPending && <Spinner className="mr-2 h-4 w-4" />}
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
