/**
 * Unified Invite & Join Requests Manager Component
 *
 * 📍 src/features/learning-circle/components/invite-section.tsx
 *
 * Studio-quality unified component combining invite sending, outgoing sent invites,
 * and incoming join requests with tabbed navigation and refined styling.
 */

"use client";

import { Mail, Search, Send, UserCheck, X } from "lucide-react";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RemoteImage } from "@/components/ui/remote-image";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { type UserResult, useSearch } from "@/hooks/use-search";
import { formatShortDate } from "@/lib/datetime";
import {
  type CirclePermissions,
  useJoinRequests,
  useRespondToJoinRequest,
  useRevokeInvite,
  useSendInvite,
  useSentInvites,
} from "../hooks";

interface InviteProps {
  circleId: string;
}

export interface InviteManagerCardProps {
  circleId: string;
  permissions?: CirclePermissions;
}

function getInitials(name: string): string {
  const parts = name.trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function InviteSearchForm({
  onSubmit,
  isPending,
}: {
  onSubmit: (muid: string) => void;
  isPending: boolean;
}) {
  const [selectedUser, setSelectedUser] = useState<UserResult | null>(null);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const {
    query: searchQuery,
    results: searchResults,
    isLoading: isSearchLoading,
    handleSearch,
    clearResults,
  } = useSearch();

  const handleSelectUser = (user: UserResult) => {
    setSelectedUser(user);
    setPopoverOpen(false);
    clearResults();
  };

  const handleClearUser = () => {
    setSelectedUser(null);
    clearResults();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetMuid = selectedUser?.muid || searchQuery.trim();
    if (!targetMuid) return;
    onSubmit(targetMuid);
    handleClearUser();
  };

  return (
    <form onSubmit={handleFormSubmit} className="flex items-start gap-2 w-full">
      <div className="flex-1 min-w-0">
        <Label htmlFor="send-muid" className="sr-only">
          Name or muid
        </Label>
        {selectedUser ? (
          <div className="flex items-center justify-between p-2 px-3.5 bg-brand-blue/10 border border-brand-blue/20 rounded-xl w-full min-w-0 h-11">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar className="h-7 w-7 shrink-0 shadow-xs">
                <AvatarImage src={selectedUser.profile_pic ?? undefined} />
                <AvatarFallback className="bg-primary/20 text-xs font-bold text-primary">
                  {getInitials(selectedUser.full_name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-foreground truncate">
                  {selectedUser.full_name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {selectedUser.muid}
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleClearUser}
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0 size-7 rounded-full transition-all duration-200"
              aria-label="Remove selected user"
            >
              <X className="size-3.5" />
            </Button>
          </div>
        ) : (
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
            <Input
              id="send-muid"
              placeholder="Search by name or muid"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => setPopoverOpen(true)}
              onBlur={() => {
                setTimeout(() => setPopoverOpen(false), 200);
              }}
              className="h-10 rounded-full pl-10"
            />
            {isSearchLoading && (
              <Spinner className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-primary animate-spin" />
            )}
            {popoverOpen && searchQuery.trim().length > 0 && (
              <div className="absolute z-50 top-full left-0 right-0 mt-1.5 bg-popover border border-border rounded-xl shadow-md overflow-hidden max-h-48 overflow-y-auto animate-in fade-in-50 slide-in-from-top-2 duration-200">
                {searchResults.length === 0 && !isSearchLoading ? (
                  <p className="p-3 text-xs text-muted-foreground text-center">
                    No users found.
                  </p>
                ) : (
                  searchResults.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectUser(user);
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-primary/5 text-left transition-colors border-b border-border/10 last:border-0 cursor-pointer"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar className="h-7 w-7 shrink-0">
                          <AvatarImage src={user.profile_pic ?? undefined} />
                          <AvatarFallback className="text-xs font-bold">
                            {getInitials(user.full_name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-foreground">
                            {user.full_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            @{user.muid}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
      <Button
        type="submit"
        disabled={(!selectedUser && !searchQuery.trim()) || isPending}
        aria-label="Send invite"
        className="h-10 shrink-0"
      >
        {isPending ? (
          <Spinner className="h-4 w-4" />
        ) : (
          <>
            <Send className="h-3.5 w-3.5" />
            <span>Send</span>
          </>
        )}
      </Button>
    </form>
  );
}

/**
 * Single unified card component for managing all circle invitations & join requests
 */
export function InviteManagerCard({
  circleId,
  permissions,
}: InviteManagerCardProps) {
  const [activeTab, setActiveTab] = useState<"sent" | "requests">("sent");
  const sendInvite = useSendInvite(circleId);
  const revokeInvite = useRevokeInvite(circleId);

  const canManageRequests = permissions
    ? permissions.role === "owner" || permissions.role === "lead"
    : true;

  const { data: sentInvites, isLoading: isSentLoading } =
    useSentInvites(circleId);
  const { data: joinRequests = [], isLoading: isRequestsLoading } =
    useJoinRequests(circleId, canManageRequests);
  const respondToRequest = useRespondToJoinRequest(circleId);

  const handleSend = (targetMuid: string) => {
    sendInvite.mutate(
      { muid: targetMuid },
      {
        onSuccess: () => {
          setActiveTab("sent");
        },
      },
    );
  };

  return (
    <div className="flex w-full flex-col gap-5 rounded-2xl border border-border bg-card p-4 sm:p-6">
      {/* ── Header ── */}
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold text-foreground">
          Invites and requests
        </h2>
        <p className="text-[12px] text-muted-foreground font-medium">
          Send invites by muid and manage incoming requests.
        </p>
      </div>

      {/* ── Send Invite Input ── */}
      {permissions?.canSendInvites !== false && (
        <InviteSearchForm
          onSubmit={handleSend}
          isPending={sendInvite.isPending}
        />
      )}

      {/* ── Segmented Tabs Navigation ── */}
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as "sent" | "requests")}
      >
        <TabsList className="w-full">
          <TabsTrigger value="sent">
            Sent{sentInvites?.length ? ` (${sentInvites.length})` : ""}
          </TabsTrigger>
          {canManageRequests && (
            <TabsTrigger value="requests">
              Requests{joinRequests.length > 0 && ` (${joinRequests.length})`}
            </TabsTrigger>
          )}
        </TabsList>
      </Tabs>

      {/* ── Tab 1: Sent Invites ── */}
      {activeTab === "sent" && (
        <div>
          {isSentLoading ? (
            <div className="flex items-center justify-center py-6">
              <Spinner className="h-5 w-5 text-primary" />
            </div>
          ) : !sentInvites || sentInvites.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                <Mail className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-[13px] font-semibold text-foreground">
                No invites sent yet
              </p>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Enter a muid above to send an invitation
              </p>
            </div>
          ) : (
            <div className="max-h-[260px] overflow-y-auto pr-1 space-y-2">
              {sentInvites.map((invite, index) => {
                const inviteKey =
                  invite.id || invite.link_id || `sent-invite-${index}`;
                const linkId =
                  invite.link_id || invite.id || invite.user_id || invite.muid;
                const isAccepted =
                  invite.status?.toLowerCase() === "accepted" ||
                  invite.is_accepted === true ||
                  invite.is_accepted === "true" ||
                  invite.is_accepted === "Accepted" ||
                  invite.is_accepted === "accepted" ||
                  invite.is_accepted === 1 ||
                  invite.is_accepted === "1";
                const isRejected =
                  invite.status?.toLowerCase() === "rejected" ||
                  invite.status?.toLowerCase() === "revoked" ||
                  invite.is_accepted === false ||
                  invite.is_accepted === "false" ||
                  invite.is_accepted === "Rejected" ||
                  invite.is_accepted === "rejected" ||
                  invite.is_accepted === "Revoked" ||
                  invite.is_accepted === "revoked" ||
                  invite.is_accepted === 0 ||
                  invite.is_accepted === "0" ||
                  invite.is_accepted === -1 ||
                  invite.is_accepted === "-1";

                let displayName = invite.full_name || "Unknown";
                if (!invite.full_name) {
                  if (invite.muid) {
                    displayName = invite.muid;
                  } else if (invite.user) {
                    if (typeof invite.user === "object") {
                      displayName =
                        invite.user.full_name ||
                        invite.user.user_id ||
                        "Unknown";
                    } else {
                      displayName = invite.user;
                    }
                  }
                }

                const userMuid =
                  invite.muid ||
                  (typeof invite.user === "object"
                    ? invite.user?.user_id
                    : undefined);
                const profilePic =
                  invite.profile_pic ||
                  (typeof invite.user === "object"
                    ? invite.user?.profile_pic
                    : null);
                const inviteDate = invite.invited_at || invite.created_at;

                return (
                  <div
                    key={String(inviteKey)}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border px-3 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative h-8 w-8 shrink-0">
                        <RemoteImage
                          src={profilePic}
                          alt={displayName}
                          fill
                          sizes="32px"
                          className="rounded-full object-cover"
                          fallback={
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                              {displayName.charAt(0)}
                            </div>
                          }
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-foreground">
                          {displayName}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {userMuid ||
                            (inviteDate
                              ? `Sent ${formatShortDate(inviteDate)}`
                              : "")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${
                          isAccepted
                            ? "bg-success/10 text-success"
                            : isRejected
                              ? "bg-destructive/10 text-destructive"
                              : "bg-warning/10 text-warning"
                        }`}
                      >
                        {isAccepted
                          ? "Accepted"
                          : isRejected
                            ? invite.status?.toLowerCase() === "revoked"
                              ? "Revoked"
                              : "Rejected"
                            : "Pending"}
                      </span>
                      {!isAccepted && !isRejected && linkId && (
                        <Button
                          type="button"
                          variant="plain-destructive"
                          size="sm"
                          onClick={() => revokeInvite.mutate(String(linkId))}
                          disabled={revokeInvite.isPending}
                          aria-label={`Revoke invite to ${displayName}`}
                        >
                          Revoke
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Tab 2: Incoming Join Requests ── */}
      {activeTab === "requests" && canManageRequests && (
        <div>
          {isRequestsLoading ? (
            <div className="flex items-center justify-center py-6">
              <Spinner className="h-5 w-5 text-warning" />
            </div>
          ) : joinRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                <UserCheck className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-[13px] font-semibold text-foreground">
                No pending join requests
              </p>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Incoming requests to join your circle will appear here
              </p>
            </div>
          ) : (
            <div className="max-h-[260px] overflow-y-auto pr-1 space-y-2">
              {joinRequests.map((req) => (
                <div
                  key={req.link_id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border px-3 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative h-8 w-8 shrink-0">
                      <RemoteImage
                        src={req.profile_pic}
                        alt={req.full_name}
                        fill
                        sizes="32px"
                        className="rounded-full object-cover"
                        fallback={
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                            {req.full_name.charAt(0)}
                          </div>
                        }
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-foreground">
                        {req.full_name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {req.muid}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        respondToRequest.mutate({
                          link_id: req.link_id,
                          action: "accept",
                        })
                      }
                      disabled={respondToRequest.isPending}
                      aria-label={`Accept ${req.full_name}`}
                    >
                      Accept
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        respondToRequest.mutate({
                          link_id: req.link_id,
                          action: "reject",
                        })
                      }
                      disabled={respondToRequest.isPending}
                      aria-label={`Reject ${req.full_name}`}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Backward compatibility exports */
export function SentInvitesCard(props: InviteManagerCardProps) {
  return <InviteManagerCard {...props} />;
}

export function InviteMemberForm({
  circleId,
  onSent,
}: InviteProps & { onSent?: () => void }) {
  const sendInvite = useSendInvite(circleId);

  const handleSend = (targetMuid: string) => {
    sendInvite.mutate(
      { muid: targetMuid },
      {
        onSuccess: () => {
          onSent?.();
        },
      },
    );
  };

  return (
    <InviteSearchForm onSubmit={handleSend} isPending={sendInvite.isPending} />
  );
}
