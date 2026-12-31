/**
 * Circle Members
 *
 * 📍 src/features/learning-circle/components/circle-members.tsx
 *
 * The first few members for the sidebar, and everyone in a table where leads
 * can remove people.
 */

"use client";

import { UserMinus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import { RowActionButton } from "@/components/dashboard/table/row-action-button";
import Table, { type Data } from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { RemoteImage } from "@/components/ui/remote-image";
import { StateDisplay } from "@/components/ui/state-display";
import { useUserInfo } from "@/features/auth";
import { KarmaBadge, PersonCell } from "@/features/shared";
import {
  type CirclePermissions,
  useCircleMembers,
  useRemoveMember,
} from "../hooks";
import type { CircleMember } from "../schemas";

const COLUMNS = [
  { column: "full_name", Label: "Member", isSortable: false },
  { column: "role", Label: "Role", isSortable: false },
  { column: "ig_karma", Label: "Karma", isSortable: false },
];

const PREVIEW_SIZE = 5;

interface PersonLineProps {
  name: string;
  muid?: string | null;
  picture?: string | null;
  detail: string;
}

/** A person's photo and name, linked to their profile. */
export function PersonLine({ name, muid, picture, detail }: PersonLineProps) {
  return (
    <div className="relative flex items-center gap-3 rounded-lg py-2.5 focus-within:ring-2 focus-within:ring-ring">
      <div className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-blue/10 text-sm font-bold text-brand-blue">
        <RemoteImage
          src={picture}
          alt=""
          fill
          sizes="36px"
          className="object-cover"
          fallback={name.charAt(0).toUpperCase()}
        />
      </div>
      <div className="min-w-0">
        {muid ? (
          <Link
            href={`/profile/${muid}`}
            className="font-semibold text-foreground outline-none wrap-anywhere after:absolute after:inset-0 hover:text-brand-blue"
          >
            {name}
          </Link>
        ) : (
          <p className="font-semibold text-foreground wrap-anywhere">{name}</p>
        )}
        <p className="text-sm text-muted-foreground">{detail}</p>
      </div>
    </div>
  );
}

const getKarma = (member: CircleMember) =>
  `${(member.ig_karma ?? 0).toLocaleString()} karma`;

/** The first few members, for the sidebar. */
export function MemberPreview({ members }: { members: CircleMember[] }) {
  return (
    <ul className="divide-y divide-border">
      {members.slice(0, PREVIEW_SIZE).map((member) => (
        <li key={member.id}>
          <PersonLine
            name={member.full_name}
            muid={member.muid}
            picture={member.profile_pic}
            detail={`${member.is_leader ? "Lead · " : ""}${getKarma(member)}`}
          />
        </li>
      ))}
    </ul>
  );
}

interface MembersTableProps {
  circleId: string;
  permissions: CirclePermissions;
}

export function MembersTable({ circleId, permissions }: MembersTableProps) {
  const [requestedPage, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [memberToRemove, setMemberToRemove] = useState<CircleMember | null>(
    null,
  );
  const { data, isLoading, error, refetch } = useCircleMembers(circleId);
  const { data: userInfo } = useUserInfo();
  const removeMember = useRemoveMember(circleId);

  const members = data?.members ?? [];
  if (data && members.length === 0) {
    return (
      <StateDisplay
        variant="no-results"
        size="sm"
        className="rounded-2xl border border-border bg-card"
        title="No members yet"
        description="Members appear here once they join."
      />
    );
  }

  const totalPages = Math.max(Math.ceil(members.length / perPage), 1);
  const page = Math.min(requestedPage, totalPages);
  const visible = members.slice((page - 1) * perPage, page * perPage);
  const find = (row: Data) => visible.find((member) => member.id === row.id);

  return (
    <>
      <Table
        rows={visible.map(({ id, full_name }) => ({ id, full_name })) as Data[]}
        isLoading={isLoading}
        error={error}
        onRetry={() => refetch()}
        page={page}
        perPage={perPage}
        columnOrder={COLUMNS}
        slNoCellClassName="hidden"
        customCellRender={(column, row) => {
          const member = find(row);
          if (!member) return null;
          if (column === "full_name") {
            return (
              <PersonCell
                name={member.full_name}
                muid={member.muid}
                picture={member.profile_pic}
              />
            );
          }
          if (column === "role") {
            return (
              <Badge variant={member.is_leader ? "default" : "secondary"}>
                {member.is_leader ? "Lead" : "Member"}
              </Badge>
            );
          }
          return <KarmaBadge karma={member.ig_karma ?? 0} />;
        }}
        customActionRender={
          permissions.canManageMembers
            ? (row) => {
                const member = find(row);
                if (
                  !member ||
                  member.is_leader ||
                  member.muid === userInfo?.muid
                ) {
                  return null;
                }
                return (
                  <RowActionButton
                    icon={UserMinus}
                    tone="destructive"
                    label={`Remove ${member.full_name}`}
                    onClick={() => setMemberToRemove(member)}
                  />
                );
              }
            : undefined
        }
      >
        <THead
          columnOrder={COLUMNS}
          onIconClick={() => {}}
          action={permissions.canManageMembers}
          slNoClassName="hidden"
        />
        {members.length > 10 && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            perPage={perPage}
            totalCount={members.length}
            onPageChange={setPage}
            onPerPageChange={(size) => {
              setPerPage(size);
              setPage(1);
            }}
          />
        )}
        <Blank />
      </Table>

      <ConfirmDialog
        open={memberToRemove !== null}
        onOpenChange={(open) => !open && setMemberToRemove(null)}
        variant="destructive"
        title={`Remove ${memberToRemove?.full_name}?`}
        description="They will leave this circle and need to ask to join again."
        confirmLabel="Remove"
        isPending={removeMember.isPending}
        onConfirm={() =>
          memberToRemove &&
          removeMember.mutate(
            { muid: memberToRemove.muid },
            { onSuccess: () => setMemberToRemove(null) },
          )
        }
      />
    </>
  );
}

export function LeadCard(props: PersonLineProps) {
  return (
    <Card className="gap-1 rounded-2xl p-4 shadow-none">
      <h2 className="font-bold text-foreground">Circle Lead</h2>
      <PersonLine {...props} />
    </Card>
  );
}
