/**
 * Achievements Tab Component
 *
 * 📍 src/features/profile/components/achievements.tsx
 *
 * When viewing own profile: shows Earned / Eligible / In Progress tabs.
 * When viewing another user's profile: shows only their earned achievements.
 */

"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import {
  IssueVCDialogListener,
  useAchievementProgress,
  useAchievements,
  useEligibleAchievements,
} from "@/features/achievements";
import { useUserAchievements } from "../hooks";
import { AchievementCard } from "./achievement-card";
import { EligibleAchievementCard } from "./eligible-achievement-card";
import { InProgressAchievementCard } from "./in-progress-achievement-card";

interface AchievementsProps {
  muid: string;
  userName: string;
  userEmail?: string;
  isOwnProfile: boolean;
}

type Tab = "earned" | "eligible" | "in-progress";

const TABS: { id: Tab; label: string }[] = [
  { id: "earned", label: "Earned" },
  { id: "eligible", label: "Eligible" },
  { id: "in-progress", label: "In Progress" },
];

export function Achievements({
  muid,
  userName,
  userEmail,
  isOwnProfile,
}: AchievementsProps) {
  const [activeTab, setActiveTab] = useState<Tab>("earned");

  // ── Earned achievements (all profiles) ───────────────────────
  const {
    data: earnedAchievements,
    isLoading: earnedLoading,
    isError: earnedError,
    error: earnedFailure,
    refetch: refetchEarned,
  } = useUserAchievements(muid);

  // ── Only fetched for own profile ──────────────────────────────
  const {
    data: eligibleAchievements,
    isLoading: eligibleLoading,
    error: eligibleFailure,
    refetch: refetchEligible,
  } = useEligibleAchievements();

  const {
    data: progressAchievements,
    isLoading: progressLoading,
    error: progressFailure,
    refetch: refetchProgress,
  } = useAchievementProgress();

  // Master list of all achievements for enriching icon/description
  const { data: allAchievements } = useAchievements();

  // Build a lookup map: achievement id → rich metadata
  const metaMap = useMemo(() => {
    if (!allAchievements) return new Map();
    return new Map(allAchievements.map((a) => [a.id, a]));
  }, [allAchievements]);

  const handleEarnedUpdate = useCallback(() => {
    refetchEarned();
  }, [refetchEarned]);

  // Build a set of already-earned achievement IDs for fast lookup.
  // The /progress/ endpoint returns ALL achievements (claimed + eligible + in-progress),
  // so we must exclude:
  //   1. Items where eligible=true  → already shown in the Eligible tab
  //   2. Items where the achievement was already earned (eligible=false, reason="Already claimed")
  const earnedIds = useMemo(
    () => new Set((earnedAchievements ?? []).map((ua) => ua.achievement.id)),
    [earnedAchievements],
  );

  const eligibleIds = useMemo(
    () => new Set((eligibleAchievements ?? []).map((ea) => ea.achievement_id)),
    [eligibleAchievements],
  );

  // Truly in-progress: not earned, not currently eligible, and has partial progress
  const inProgressAchievements = useMemo(
    () =>
      (progressAchievements ?? []).filter(
        (item) =>
          !item.eligible &&
          !earnedIds.has(item.achievement_id) &&
          !eligibleIds.has(item.achievement_id),
      ),
    [progressAchievements, earnedIds, eligibleIds],
  );

  // ── Error state ───────────────────────────────────────────────
  if (earnedError) {
    return (
      <div className="rounded-2xl border border-border bg-card">
        <QueryErrorState
          title="Couldn't load achievements"
          error={earnedFailure}
          onRetry={() => refetchEarned()}
        />
      </div>
    );
  }

  // ── Loading state ─────────────────────────────────────────────
  const isLoading =
    earnedLoading || (isOwnProfile && (eligibleLoading || progressLoading));

  if (isLoading) {
    return (
      <div
        role="status"
        className="space-y-6 rounded-2xl border border-border bg-card p-4 sm:p-5"
      >
        <span className="sr-only">Loading achievements</span>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Skeleton className="h-6 w-32" />
          {isOwnProfile && <Skeleton className="h-10 w-64 rounded-full" />}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((card) => (
            <div
              key={card}
              className="flex flex-col items-center gap-3 rounded-xl border border-border p-4"
            >
              <Skeleton className="size-24 rounded-full" />
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-full max-w-36" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Other user's profile: simple earned grid ──────────────────
  if (!isOwnProfile) {
    if (!earnedAchievements || earnedAchievements.length === 0) {
      return (
        <div className="rounded-2xl border border-border bg-card">
          <StateDisplay
            variant="no-tasks"
            size="sm"
            titleAs="h3"
            title="No achievements yet"
            description={`${userName} hasn't earned any achievements yet.`}
          />
        </div>
      );
    }

    return (
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-foreground">
            Achievements ({earnedAchievements.length})
          </h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {earnedAchievements.map((ua) => (
            <AchievementCard
              key={ua.id}
              achievement={ua}
              muid={muid}
              userName={userName}
              userEmail={userEmail}
              isOwnProfile={false}
              onAchievementUpdate={handleEarnedUpdate}
            />
          ))}
        </div>
      </div>
    );
  }

  // ── Own profile: tabbed interface ─────────────────────────────
  const earnedCount = earnedAchievements?.length ?? 0;
  const eligibleCount = eligibleAchievements?.length ?? 0;
  const inProgressCount = inProgressAchievements.length;

  const tabCounts: Record<Tab, number> = {
    earned: earnedCount,
    eligible: eligibleCount,
    "in-progress": inProgressCount,
  };

  const findTaskLink = (
    <Button asChild variant="outline" size="sm">
      <Link href="/dashboard/mujourney">Find a task</Link>
    </Button>
  );

  return (
    <>
      {/* VC dialog listener for claim flow */}
      <IssueVCDialogListener />

      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-6">
        {/* Tab bar */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h3 className="text-base font-semibold text-foreground">
            Achievements
          </h3>

          <div className="flex items-center gap-1 rounded-full bg-muted p-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? "bg-brand-blue text-on-brand shadow"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
                {tabCounts[tab.id] > 0 && (
                  <span
                    className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-semibold ${
                      activeTab === tab.id
                        ? "bg-on-brand/20 text-on-brand"
                        : "bg-muted-foreground/20 text-muted-foreground"
                    }`}
                  >
                    {tabCounts[tab.id]}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ── Earned Tab ─────────────────────────────────────── */}
        {activeTab === "earned" &&
          (earnedCount === 0 ? (
            <StateDisplay
              variant="no-tasks"
              size="sm"
              titleAs="h3"
              title="No achievements earned yet"
              description="Complete tasks to earn your first one."
              action={findTaskLink}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {earnedAchievements?.map((ua) => (
                <AchievementCard
                  key={ua.id}
                  achievement={ua}
                  muid={muid}
                  userName={userName}
                  userEmail={userEmail}
                  isOwnProfile={true}
                  onAchievementUpdate={handleEarnedUpdate}
                />
              ))}
            </div>
          ))}

        {/* ── Eligible Tab ───────────────────────────────────── */}
        {activeTab === "eligible" &&
          (eligibleFailure && !eligibleAchievements ? (
            <QueryErrorState
              title="Couldn't load eligible achievements"
              error={eligibleFailure}
              onRetry={() => refetchEligible()}
            />
          ) : eligibleCount === 0 ? (
            <StateDisplay
              variant="no-tasks"
              size="sm"
              titleAs="h3"
              title="Nothing to claim right now"
              description="Achievements you qualify for show up here, ready to claim."
              action={findTaskLink}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {eligibleAchievements?.map((item) => (
                <EligibleAchievementCard
                  key={item.achievement_id}
                  item={item}
                  meta={metaMap.get(item.achievement_id)}
                  onClaimed={handleEarnedUpdate}
                />
              ))}
            </div>
          ))}

        {/* ── In Progress Tab ────────────────────────────────── */}
        {activeTab === "in-progress" &&
          (progressFailure && !progressAchievements ? (
            <QueryErrorState
              title="Couldn't load your progress"
              error={progressFailure}
              onRetry={() => refetchProgress()}
            />
          ) : inProgressCount === 0 ? (
            <StateDisplay
              variant="no-tasks"
              size="sm"
              titleAs="h3"
              title="No achievements in progress"
              description="Start a task and your progress shows up here."
              action={findTaskLink}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {inProgressAchievements.map((item) => (
                <InProgressAchievementCard
                  key={item.achievement_id}
                  item={item}
                  meta={metaMap.get(item.achievement_id)}
                />
              ))}
            </div>
          ))}
      </div>
    </>
  );
}
