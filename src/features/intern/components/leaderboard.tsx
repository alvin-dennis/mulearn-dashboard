"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserInfo, useUserProfile } from "@/features/auth";
import { KarmaBadge, PersonAvatar } from "@/features/shared";
import { cn } from "@/lib/utils";
import {
  useLeaderboard,
  useLeaderboardMe,
  useTopLeaderboard,
} from "../hooks/use-intern";
import { isCurrentLeaderboardUser } from "../utils/intern-helpers";

interface TopRow {
  id: string;
  muid?: string;
  rank: number;
  name: string;
  points: number;
  picture?: string | null;
}

export function EliteLeaders() {
  const { data: userInfo, isLoading: isUserLoading } = useUserInfo();
  const { data: profile, isLoading: isProfileLoading } = useUserProfile();
  const {
    data: topLeaderboard,
    isLoading: isTopLoading,
    error,
    refetch,
  } = useTopLeaderboard();
  const { data: meRank, isLoading: isMeLoading } = useLeaderboardMe();
  // The top list has no photos; the full leaderboard does. Same request as the
  // leaderboard page's podium, so the two share one cached answer.
  const { data: board } = useLeaderboard({ page: 1, page_size: 3 });
  const ownPicture = profile?.profile_pic || userInfo?.profile_pic;
  const getPicture = (row: TopRow, isCurrentUser: boolean) =>
    (isCurrentUser && ownPicture) ||
    board?.data.find((item) => item.user_id === row.id)?.profile_pic ||
    row.picture;

  const isLoading =
    isUserLoading || isProfileLoading || isTopLoading || isMeLoading;

  const userDisplayName = useMemo(() => {
    return (
      profile?.full_name ||
      userInfo?.full_name ||
      profile?.muid ||
      userInfo?.muid ||
      ""
    );
  }, [profile, userInfo]);

  const leaderboardIdentity = useMemo(
    () => ({
      profileId: profile?.id,
      muids: [profile?.muid, userInfo?.muid],
    }),
    [profile?.id, profile?.muid, userInfo?.muid],
  );

  const allRows = useMemo<TopRow[]>(() => {
    return (topLeaderboard || [])
      .filter((item) => item.status !== "INACTIVE")
      .map((item) => ({
        id: item.user_id,
        muid: item.muid,
        rank: item.rank,
        name: item.full_name,
        points: item.karma,
        picture: item.profile_pic,
      }));
  }, [topLeaderboard]);

  const topRows = useMemo(() => {
    if (isLoading) return [];

    const isMe = (row: { id: string; muid?: string }) =>
      isCurrentLeaderboardUser(
        { user_id: row.id, muid: row.muid },
        leaderboardIdentity,
      );

    const userInTop3 = allRows.slice(0, 3).some((row) => isMe(row));

    if (userInTop3) {
      // User is in the top 3, show the top 4
      return allRows.slice(0, 4);
    } else {
      // User is not in the top 3, show top 3 and append the user as 4th row
      const result = allRows.slice(0, 3);
      let userRow = allRows.find((row) => isMe(row));
      if (!userRow) {
        userRow = {
          id: profile?.id || userInfo?.muid || "me",
          muid: profile?.muid || userInfo?.muid,
          rank: meRank?.rank ?? 0,
          name: userDisplayName,
          points: meRank?.karma ?? 0,
        };
      }
      result.push(userRow);
      return result;
    }
  }, [
    allRows,
    leaderboardIdentity,
    profile?.id,
    profile?.muid,
    userInfo?.muid,
    userDisplayName,
    meRank,
    isLoading,
  ]);

  const renderRows = () => {
    if (isLoading) {
      return [1, 2, 3, 4].map((row) => (
        <li key={row} className="flex items-center gap-3 py-3">
          <Skeleton className="size-9 rounded-xl" />
          <Skeleton className="size-9 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
        </li>
      ));
    }
    return topRows.map((row, index) => {
      const isCurrentUser = isCurrentLeaderboardUser(
        { user_id: row.id, muid: row.muid },
        leaderboardIdentity,
      );
      return (
        <li key={row.id} className="flex items-center gap-3 py-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-sm font-bold text-brand-blue tabular-nums">
            <span className="sr-only">Rank </span>
            {row.rank || index + 1}
          </span>
          <PersonAvatar
            name={row.name}
            picture={getPicture(row, isCurrentUser)}
          />
          <div className="min-w-0 space-y-1">
            <p className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "text-sm text-foreground wrap-anywhere",
                  isCurrentUser ? "font-bold" : "font-semibold",
                )}
              >
                {row.name}
              </span>
              {isCurrentUser && <Badge>You</Badge>}
            </p>
            <KarmaBadge karma={row.points} />
          </div>
        </li>
      );
    });
  };

  return (
    <section
      aria-label="Top Interns"
      className="rounded-2xl border border-border bg-card p-4 sm:p-5"
    >
      <h2 className="font-display text-lg font-bold text-foreground">
        Top Interns
      </h2>
      <p className="mb-3 text-sm text-muted-foreground">
        All-time Hall of Fame
      </p>
      {error && !topLeaderboard && !isLoading ? (
        <QueryErrorState
          title="We couldn't load the top interns"
          error={error}
          onRetry={() => refetch()}
        />
      ) : (
        <ul className="divide-y divide-border rounded-2xl border border-border px-4">
          {renderRows()}
        </ul>
      )}
      <Button asChild variant="outline" size="sm" className="mt-4">
        <Link href="/dashboard/intern/leaderboard">Full Board</Link>
      </Button>
    </section>
  );
}
