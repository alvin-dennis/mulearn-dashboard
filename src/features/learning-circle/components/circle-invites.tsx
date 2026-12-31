/**
 * Circle Invites
 *
 * 📍 src/features/learning-circle/components/circle-invites.tsx
 *
 * For the circle's lead: people who asked to join and invites that were sent,
 * in one table, and the dialog that sends a new invite.
 */

"use client";

import { Check, Undo2, X } from "lucide-react";
import { useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import { RowActionButton } from "@/components/dashboard/table/row-action-button";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MuidSearchInput } from "@/components/ui/muid-search-input";
import { StateDisplay } from "@/components/ui/state-display";
import { PersonCell } from "@/features/shared";
import { formatShortDate } from "@/lib/datetime";
import {
  useJoinRequests,
  useRespondToJoinRequest,
  useRevokeInvite,
  useSendInvite,
  useSentInvites,
} from "../hooks";
import type { Invite } from "../schemas";

const COLUMNS = [
  { column: "full_name", Label: "Person", isSortable: false },
  { column: "type", Label: "Type", isSortable: false },
  { column: "date", Label: "Date", isSortable: false },
  { column: "status", Label: "Status", isSortable: false },
];

const STATUS_VARIANTS = {
  Pending: "warning",
  Accepted: "success",
  Rejected: "destructive",
  Revoked: "secondary",
} as const;

type InviteStatus = keyof typeof STATUS_VARIANTS;

/** The server has sent the answer as a word, a flag and a number over time. */
export function getInviteStatus(invite: Invite): InviteStatus {
  const status = invite.status?.toLowerCase();
  const answer = String(invite.is_accepted ?? "").toLowerCase();
  if (status === "accepted" || ["true", "accepted", "1"].includes(answer)) {
    return "Accepted";
  }
  if (status === "revoked" || answer === "revoked") return "Revoked";
  if (
    status === "rejected" ||
    ["false", "rejected", "0", "-1"].includes(answer)
  ) {
    return "Rejected";
  }
  return "Pending";
}

interface InviteRow {
  id: string;
  kind: "request" | "invite";
  name: string;
  muid?: string;
  picture?: string | null;
  date?: string | null;
  status: InviteStatus;
  /** What Accept, Reject and Revoke are sent with. */
  linkId?: string;
}

function toInviteRow(invite: Invite, index: number): InviteRow {
  const user = typeof invite.user === "object" ? invite.user : undefined;
  const userText = typeof invite.user === "string" ? invite.user : undefined;
  const linkId =
    invite.link_id || invite.id || invite.user_id || invite.muid || undefined;
  return {
    id: `invite-${linkId ?? index}`,
    kind: "invite",
    name:
      invite.full_name ||
      invite.muid ||
      user?.full_name ||
      user?.user_id ||
      userText ||
      "Unknown",
    muid: invite.muid || user?.user_id,
    picture: invite.profile_pic || user?.profile_pic,
    date: invite.invited_at || invite.created_at,
    status: getInviteStatus(invite),
    linkId: linkId === undefined ? undefined : String(linkId),
  };
}

/** Join requests first, since those wait for the lead. */
export function useCircleInvites(circleId: string, enabled: boolean) {
  const requests = useJoinRequests(circleId, enabled);
  const invites = useSentInvites(enabled ? circleId : "");

  const rows: InviteRow[] = [
    ...(requests.data ?? []).map((request) => ({
      id: `request-${request.link_id}`,
      kind: "request" as const,
      name: request.full_name,
      muid: request.muid,
      picture: request.profile_pic,
      date: request.requested_at,
      status: "Pending" as const,
      linkId: request.link_id,
    })),
    ...(invites.data ?? []).map(toInviteRow),
  ];

  return {
    rows,
    isLoading: requests.isLoading || invites.isLoading,
    error: requests.error ?? invites.error,
    refetch: () => {
      requests.refetch();
      invites.refetch();
    },
  };
}

interface CircleInvitesTableProps extends ReturnType<typeof useCircleInvites> {
  circleId: string;
  onInvite: () => void;
}

export function CircleInvitesTable({
  circleId,
  rows,
  isLoading,
  error,
  refetch,
  onInvite,
}: CircleInvitesTableProps) {
  const [requestedPage, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const respond = useRespondToJoinRequest(circleId);
  const revoke = useRevokeInvite(circleId);

  if (!isLoading && !error && rows.length === 0) {
    return (
      <StateDisplay
        variant="no-results"
        size="sm"
        className="rounded-2xl border border-border bg-card"
        title="No invites or requests"
        description="Invites you send and people who ask to join show up here."
        action={<Button onClick={onInvite}>Invite Member</Button>}
      />
    );
  }

  const totalPages = Math.max(Math.ceil(rows.length / perPage), 1);
  const page = Math.min(requestedPage, totalPages);
  const visible = rows.slice((page - 1) * perPage, page * perPage);
  const find = (row: Data) => visible.find((item) => item.id === row.id);

  return (
    <Table
      rows={visible.map(({ id, name }) => ({ id, full_name: name })) as Data[]}
      isLoading={isLoading}
      error={error}
      onRetry={refetch}
      page={page}
      perPage={perPage}
      columnOrder={COLUMNS}
      slNoCellClassName="hidden"
      customCellRender={(column, row) => {
        const item = find(row);
        if (!item) return null;
        if (column === "full_name") {
          return item.muid ? (
            <PersonCell
              name={item.name}
              muid={item.muid}
              picture={item.picture}
            />
          ) : (
            <span className="font-semibold text-foreground">{item.name}</span>
          );
        }
        if (column === "type") {
          return (
            <span>
              {item.kind === "request" ? "Join request" : "Sent invite"}
            </span>
          );
        }
        if (column === "date") return <span>{formatShortDate(item.date)}</span>;
        return (
          <Badge variant={STATUS_VARIANTS[item.status]}>{item.status}</Badge>
        );
      }}
      customActionRender={(row) => {
        const item = find(row);
        const linkId = item?.linkId;
        if (!item || !linkId || item.status !== "Pending") return null;
        if (item.kind === "invite") {
          return (
            <RowActionButton
              icon={Undo2}
              tone="destructive"
              label={`Revoke invite to ${item.name}`}
              disabled={revoke.isPending}
              onClick={() => revoke.mutate(linkId)}
            />
          );
        }
        return (
          <div className="flex gap-1">
            <RowActionButton
              icon={Check}
              tone="success"
              label={`Accept ${item.name}`}
              disabled={respond.isPending}
              onClick={() =>
                respond.mutate({ link_id: linkId, action: "accept" })
              }
            />
            <RowActionButton
              icon={X}
              tone="destructive"
              label={`Reject ${item.name}`}
              disabled={respond.isPending}
              onClick={() =>
                respond.mutate({ link_id: linkId, action: "reject" })
              }
            />
          </div>
        );
      }}
    >
      <THead
        columnOrder={COLUMNS}
        onIconClick={() => {}}
        action
        slNoClassName="hidden"
      />
      {rows.length > 10 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          perPage={perPage}
          totalCount={rows.length}
          onPageChange={setPage}
          onPerPageChange={(size) => {
            setPerPage(size);
            setPage(1);
          }}
        />
      )}
      <Blank />
    </Table>
  );
}

interface InviteMemberDialogProps {
  circleId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InviteMemberDialog({
  circleId,
  open,
  onOpenChange,
}: InviteMemberDialogProps) {
  const [user, setUser] = useState<{ muid: string; name: string } | null>(null);
  const sendInvite = useSendInvite(circleId);

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) setUser(null);
    onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Invite a member</DialogTitle>
          <DialogDescription>
            Find them by name or muid. They join once they accept.
          </DialogDescription>
        </DialogHeader>
        <MuidSearchInput
          onSelectUser={(found) =>
            setUser({ muid: found.muid, name: found.full_name })
          }
          selectedUser={user}
          onClear={() => setUser(null)}
          placeholder="Search by name or muid"
          disabled={sendInvite.isPending}
        />
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!user || sendInvite.isPending}
            onClick={() =>
              user &&
              sendInvite.mutate(
                { muid: user.muid },
                { onSuccess: () => handleOpenChange(false) },
              )
            }
          >
            {sendInvite.isPending ? "Sending…" : "Send"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
