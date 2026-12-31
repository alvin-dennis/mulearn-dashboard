"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Blank } from "@/components/dashboard/table/Blank";
import Pagination from "@/components/dashboard/table/pagination";
import Table from "@/components/dashboard/table/Table";
import THead from "@/components/dashboard/table/Thead";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { useUserInfo, useUserProfile } from "@/features/auth";
import {
  isCurrentLeaderboardUser,
  type TLeaderboardRow,
  useLeaderboard,
  useLeaderboardMe,
} from "@/features/intern";
import { Podium } from "@/features/leaderboard";
import { KarmaBadge, PersonAvatar, PersonCell } from "@/features/shared";

const COLUMNS = [
  { column: "rank", Label: "Rank", isSortable: false },
  { column: "name", Label: "Intern", isSortable: false },
  { column: "team", Label: "Team", isSortable: false },
  { column: "status", Label: "Status", isSortable: false },
  { column: "karma", Label: "Karma", isSortable: false },
];

function getStatusBadge(status?: string) {
  switch (status) {
    case "ACTIVE":
      return <Badge variant="success">Active</Badge>;
    case "ON_LEAVE":
      return <Badge variant="warning">On leave</Badge>;
    case "AT_RISK":
      return (
        <Badge className="border-destructive/20 bg-destructive/10 text-destructive shadow-none hover:bg-destructive/10">
          At risk
        </Badge>
      );
    default:
      return <span>{status ?? "—"}</span>;
  }
}

export function LeaderboardPageClient() {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const { data: userInfo } = useUserInfo();
  const { data: profile } = useUserProfile();
  const { data: me } = useLeaderboardMe();
  const identity = useMemo(
    () => ({
      profileId: profile?.id,
      muids: [profile?.muid, userInfo?.muid],
    }),
    [profile?.id, profile?.muid, userInfo?.muid],
  );
  const isMe = (row: TLeaderboardRow) =>
    isCurrentLeaderboardUser(row, identity);
  const pictureOf = (row: TLeaderboardRow) =>
    isMe(row)
      ? (profile?.profile_pic ?? userInfo?.profile_pic ?? row.profile_pic)
      : row.profile_pic;

  // The top three stay on the podium whatever page the table is on.
  const podiumQuery = useLeaderboard({ page: 1, page_size: 3 });
  const boardQuery = useLeaderboard({ page, page_size: perPage });

  const topThree = (podiumQuery.data?.data ?? []).filter(
    (row) => row.status !== "INACTIVE",
  );
  const rows = (boardQuery.data?.data ?? []).filter(
    (row) => row.status !== "INACTIVE" && row.rank > 3,
  );
  const count = boardQuery.data?.pagination?.count ?? 0;

  const renderCell = (column: string, row: TLeaderboardRow) => {
    switch (column) {
      case "rank":
        return isMe(row) ? (
          <Badge className="bg-brand-blue/10 text-brand-blue shadow-none hover:bg-brand-blue/10">
            You · {row.rank}
          </Badge>
        ) : (
          <span className="font-bold text-foreground">{row.rank}</span>
        );
      case "name":
        return row.muid ? (
          <PersonCell
            name={row.full_name}
            muid={row.muid}
            picture={pictureOf(row)}
          />
        ) : (
          <span className="flex items-center gap-3 font-semibold text-foreground">
            <PersonAvatar name={row.full_name} picture={pictureOf(row)} />
            {row.full_name}
          </span>
        );
      case "team":
        return <span>{row.guild || "—"}</span>;
      case "status":
        return getStatusBadge(row.status);
      default:
        return <KarmaBadge karma={row.karma} />;
    }
  };

  const renderBoard = () => {
    if (podiumQuery.isLoading) return <PodiumSkeleton />;
    if (!podiumQuery.data) {
      return (
        <QueryErrorState
          title="We couldn't load the leaderboard"
          error={podiumQuery.error}
          onRetry={() => {
            podiumQuery.refetch();
            boardQuery.refetch();
          }}
        />
      );
    }
    if (topThree.length === 0) {
      return (
        <StateDisplay
          variant="no-results"
          title="No top interns yet"
          description="Finish a task to appear here."
          action={
            <Button asChild>
              <Link href="/dashboard/intern/tasks">Tasks</Link>
            </Button>
          }
        />
      );
    }
    return (
      <>
        <Podium
          entries={topThree.map((row) => ({
            id: row.user_id,
            rank: row.rank,
            name: isMe(row) ? "You" : row.full_name,
            detail: row.muid,
            profile_pic: pictureOf(row) ?? undefined,
            karma: row.karma,
            link: row.muid
              ? `/profile/${encodeURIComponent(row.muid)}`
              : undefined,
          }))}
        />
        <section aria-label="Rankings">
          <Table
            rows={rows.map((row) => ({ id: row.user_id }))}
            isLoading={boardQuery.isLoading}
            error={boardQuery.error}
            onRetry={() => boardQuery.refetch()}
            emptyMessage="No interns ranked below the top 3."
            page={page}
            perPage={perPage}
            columnOrder={COLUMNS}
            slNoCellClassName="hidden"
            customCellRender={(column, { id }) => {
              const row = rows.find(({ user_id }) => user_id === id);
              return row ? renderCell(column, row) : null;
            }}
          >
            <THead
              columnOrder={COLUMNS}
              onIconClick={() => {}}
              action={false}
              slNoClassName="hidden"
            />
            <Pagination
              currentPage={page}
              totalPages={boardQuery.data?.pagination?.totalPages || 1}
              perPage={perPage}
              // The server's pages count the top 3 too.
              totalCount={count}
              onPageChange={setPage}
              onPerPageChange={(size) => {
                setPerPage(size);
                setPage(1);
              }}
            />
            <Blank />
          </Table>
        </section>
      </>
    );
  };

  return (
    <div className="space-y-5">
      <BackLink href="/dashboard/intern" className="mb-2">
        Intern Overview
      </BackLink>
      <PageHeader
        title={
          me?.rank ? (
            <>
              You are ranked{" "}
              <span className="text-brand-blue">
                #{me.rank.toLocaleString()}
              </span>
            </>
          ) : (
            <>
              Intern <span className="text-brand-blue">Leaderboard</span>
            </>
          )
        }
        description={
          me?.rank ? (
            <span className="flex flex-wrap items-center gap-2">
              <KarmaBadge karma={me.karma} /> from intern work
            </span>
          ) : (
            "Karma earned from intern tasks"
          )
        }
      />
      {renderBoard()}
    </div>
  );
}

function PodiumSkeleton() {
  return (
    <>
      <div className="rounded-3xl bg-brand-blue/10 px-3 pt-5 sm:px-6">
        <div className="mx-auto flex max-w-2xl items-end justify-center gap-2 sm:gap-4">
          {["h-48", "h-56", "h-44"].map((height) => (
            <div
              key={height}
              className={`flex min-w-0 flex-1 flex-col items-center gap-2 rounded-t-2xl bg-card px-2 pt-3 ${height}`}
            >
              <Skeleton className="size-10 rounded-full" />
              <Skeleton className="size-12 rounded-full" />
              <Skeleton className="h-4 w-20 max-w-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
        {["a", "b", "c", "d", "e"].map((row) => (
          <Skeleton key={row} className="h-10 w-full" />
        ))}
      </div>
    </>
  );
}
