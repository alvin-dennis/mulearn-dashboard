"use client";

/**
 * MuJourney Dashboard Component
 *
 * 📍 src/features/mujourney/components/MuJourneyDashboard.tsx
 *
 * Orchestrates the three journey tabs using the unified task list API.
 * Picking an interest group refetches the list with ?ig_id=<uuid>, which
 * replaces the become_expert section with only that group's tasks.
 */

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { authStore } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { useInterestGroups } from "../hooks/useInterestGroups";
import { useTaskList } from "../hooks/useTaskList";
import { useUserLevelFeed } from "../hooks/useUserLevelFeed";
import { JourneyHeader } from "./JourneyHeader";
import { JourneyTaskBrowser } from "./JourneyTaskBrowser";

const SIGN_IN_TITLE = "Sign in to see these tasks";

export function MuJourneyDashboard() {
  const [selectedIG, setSelectedIG] = useState<string | null>(null);
  // Set after mount, so the first render matches the server's.
  const [isVisitor, setIsVisitor] = useState(false);

  useEffect(() => {
    setIsVisitor(!authStore.isAuthenticated());
  }, []);

  const taskList = useTaskList({ igId: selectedIG ?? undefined });
  const { data: igData } = useInterestGroups();
  const needsInterestGroup = igData?.response?.aois?.length === 0;
  const { data: levelFeed } = useUserLevelFeed();

  const sections = taskList.data?.response;
  const interestGroups = igData?.response?.aois ?? [];

  const signInAction = (
    <Button asChild variant="outline" size="sm">
      <Link href="/login">Sign in</Link>
    </Button>
  );

  const browserProps = {
    error: taskList.error,
    onRetry: () => taskList.refetch(),
    showStatus: !isVisitor,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <JourneyHeader
          title="µJourney"
          subtitle="Your Learning Path. Complete tasks, earn karma, level up."
        />
        {isVisitor && (
          <Button asChild className="shrink-0 self-start">
            <Link href="/register">Sign up to track your progress</Link>
          </Button>
        )}
      </div>

      <Tabs defaultValue="start-learning" className="gap-5">
        <TabsList>
          <TabsTrigger value="start-learning">Start Journey</TabsTrigger>
          <TabsTrigger value="become-expert">Become Expert</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
        </TabsList>

        <TabsContent value="start-learning">
          <JourneyTaskBrowser
            {...browserProps}
            tasks={sections?.start_journey ?? []}
            isLoading={taskList.isLoading}
            showLevelMap
            userLevel={levelFeed?.level_order}
            emptyTitle="No starter tasks right now"
            emptyDescription="Tasks for each level are listed here once they're published."
          />
        </TabsContent>

        <TabsContent value="become-expert" className="space-y-5">
          <div>
            <h2 className="text-lg font-bold">Advanced Interest Group Tasks</h2>
            <p className="text-sm text-muted-foreground">
              Complete specialized tasks in your interest groups
            </p>
          </div>

          {interestGroups.length > 0 && (
            <fieldset className="flex flex-wrap gap-2">
              <legend className="sr-only">Filter by interest group</legend>
              {[{ id: null, name: "All groups" }, ...interestGroups].map(
                (ig) => {
                  const isActive = selectedIG === ig.id;
                  return (
                    <button
                      key={ig.id ?? "all"}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedIG(ig.id)}
                      className={cn(
                        "cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isActive
                          ? "border-brand-blue bg-brand-blue text-on-brand"
                          : "border-border hover:border-brand-blue hover:text-brand-blue",
                      )}
                    >
                      {ig.name}
                    </button>
                  );
                },
              )}
            </fieldset>
          )}

          <JourneyTaskBrowser
            {...browserProps}
            key={selectedIG ?? "all"}
            tasks={sections?.become_expert ?? []}
            isLoading={taskList.isLoading || taskList.isPlaceholderData}
            emptyTitle={isVisitor ? SIGN_IN_TITLE : "No expert tasks yet"}
            emptyDescription={
              isVisitor
                ? "Expert tasks depend on the interest groups you join."
                : needsInterestGroup
                  ? "You haven't joined any interest groups yet. Join one to see its tasks."
                  : selectedIG
                    ? "This interest group has no expert tasks right now."
                    : "Your interest groups have no expert tasks right now."
            }
            emptyAction={
              isVisitor ? (
                signInAction
              ) : needsInterestGroup ? (
                <Button asChild variant="outline" size="sm">
                  <Link href="/dashboard/profile">
                    Choose groups on your profile
                  </Link>
                </Button>
              ) : selectedIG ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedIG(null)}
                >
                  Show all groups
                </Button>
              ) : undefined
            }
          />
        </TabsContent>

        <TabsContent value="events" className="space-y-5">
          <div>
            <h2 className="text-lg font-bold">Event Tasks</h2>
            <p className="text-sm text-muted-foreground">
              Earn karma by completing tasks from µLearn events
            </p>
          </div>
          <JourneyTaskBrowser
            {...browserProps}
            tasks={sections?.events ?? []}
            isLoading={taskList.isLoading}
            emptyTitle={isVisitor ? SIGN_IN_TITLE : "No event tasks right now"}
            emptyDescription={
              isVisitor
                ? "Event tasks are for signed-in members."
                : "Tasks show up here when an event sets them."
            }
            emptyAction={
              isVisitor ? (
                signInAction
              ) : (
                <Button asChild variant="outline" size="sm">
                  <Link href="/dashboard/events">See events</Link>
                </Button>
              )
            }
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
