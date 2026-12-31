/**
 * Public User Journey Page (Client Component)
 *
 * View another user's public journey.
 * Uses only the public journey endpoint; no task list merge.
 */

"use client";

import { Zap } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { ApiError } from "@/api";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RemoteImage } from "@/components/ui/remote-image";
import { StateDisplay } from "@/components/ui/state-display";
import { JourneyHeader, JourneyTaskBrowser } from "@/features/mujourney";
import { usePublicUserJourney } from "@/features/mujourney/hooks";
import type { TaskListPublic } from "@/features/mujourney/schemas";
import { parseLevelNumber, usePublicProfile } from "@/features/profile";

interface PublicUserJourneyPageClientProps {
  muid: string;
}

function isPrivateJourney(error: unknown): boolean {
  if (!(error instanceof ApiError)) return false;
  return error.status === 403 || /private/i.test(error.message);
}

export function PublicUserJourneyPageClient({
  muid,
}: PublicUserJourneyPageClientProps) {
  const {
    data: journeyData,
    isLoading,
    error,
    refetch,
  } = usePublicUserJourney(muid);
  // Only for the header. Without it, the page still works with the muid.
  const decodedMuid = decodeURIComponent(muid);
  const { data: profile } = usePublicProfile(decodedMuid);
  const memberLevel = profile ? parseLevelNumber(profile.level) : undefined;

  // The endpoint still returns the old level shape, so flatten it into tasks.
  const tasks = useMemo<TaskListPublic[]>(
    () =>
      (journeyData?.response ?? []).flatMap((level) =>
        // biome-ignore lint/suspicious/noExplicitAny: Legacy mapping
        level.tasks.map((task: any) => ({
          id: task.id || task.task_id || "",
          hashtag: task.hashtag || "",
          title: task.task_name || "Untitled Task",
          description: task.task_description || null,
          karma: task.karma || 0,
          channel: task.submission_channel?.name || null,
          discord_id: task.submission_channel?.discord_id || null,
          type: task.type || "regular",
          variable_karma: task.variable_karma || false,
          level: level.name || "General",
          ig: task.interest_group?.name || null,
          event: task.event || null,
          event_id: task.event_id || null,
          completed: task.completed || false,
        })),
      ),
    [journeyData],
  );

  const doneCount = tasks.filter((task) => task.completed).length;

  return (
    <div className="space-y-5">
      {profile ? (
        <BackLink href={`/profile/${encodeURIComponent(profile.muid)}`}>
          {`${profile.full_name.split(" ")[0]}'s profile`}
        </BackLink>
      ) : (
        <BackLink href="/dashboard/mujourney">µJourney</BackLink>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        {profile && (
          <RemoteImage
            src={profile.profile_pic}
            alt=""
            width={80}
            height={80}
            className="size-20 shrink-0 rounded-full border-4 border-brand-blue/10 object-cover"
            fallback={
              <span
                aria-hidden="true"
                className="flex size-20 shrink-0 items-center justify-center rounded-full bg-brand-blue font-display text-3xl font-bold text-on-brand"
              >
                {profile.full_name.charAt(0)}
              </span>
            }
          />
        )}
        <div className="min-w-0">
          <JourneyHeader
            title={`${profile?.full_name ?? decodedMuid}'s Journey`}
            subtitle={
              tasks.length > 0
                ? `${doneCount} of ${tasks.length} tasks done`
                : "Their Learning Path"
            }
          />
          {profile && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="wrap-anywhere">{profile.muid}</span>
              <Badge variant="secondary">Level {memberLevel}</Badge>
              <Badge variant="warning" className="gap-1">
                <Zap className="size-3" aria-hidden="true" />
                {(profile.karma ?? 0).toLocaleString()} karma
              </Badge>
            </div>
          )}
        </div>
      </div>

      {isPrivateJourney(error) ? (
        <StateDisplay
          variant="no-access"
          title="This journey is private"
          description="The member has a private profile, so their tasks aren't shown."
          action={
            <Button asChild>
              <Link href="/dashboard/mujourney">Back to µJourney</Link>
            </Button>
          }
        />
      ) : (
        <JourneyTaskBrowser
          tasks={tasks}
          isLoading={isLoading}
          error={error}
          onRetry={() => refetch()}
          showLevelMap
          userLevel={memberLevel}
          readOnly
          emptyDescription="This member's tasks will appear here."
        />
      )}
    </div>
  );
}
