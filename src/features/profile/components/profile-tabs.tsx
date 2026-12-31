/**
 * Profile Tabs Component
 *
 * 📍 src/features/profile/components/profile-tabs.tsx
 *
 * Tab navigation for profile sections, wrapping the open section. The tab bar
 * is as wide as the section below it.
 */

"use client";

import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type ProfileTab =
  | "basic-details"
  | "karma-history"
  | "mu-voyage"
  | "achievements"
  | "badges"
  | "projects";

interface ProfileTabsProps {
  activeTab: ProfileTab;
  onTabChange: (tab: ProfileTab) => void;
  /** The open section. It stretches to end level with the sidebar. */
  children: ReactNode;
}

const tabs: { id: ProfileTab; label: string }[] = [
  { id: "basic-details", label: "Basic Details" },
  { id: "karma-history", label: "Karma History" },
  { id: "mu-voyage", label: "µJourney" },
  { id: "achievements", label: "Achievements" },
  { id: "badges", label: "Badges" },
  { id: "projects", label: "Projects" },
];

export function ProfileTabs({
  activeTab,
  onTabChange,
  children,
}: ProfileTabsProps) {
  return (
    <Tabs
      value={activeTab}
      onValueChange={(value) => onTabChange(value as ProfileTab)}
      className="flex-1 gap-4"
    >
      <div className="w-full overflow-x-auto rounded-full">
        <TabsList className="w-full min-w-max max-w-none">
          {tabs.map((tab) => (
            // Narrower on phones, so the cut-off fourth tab shows there's more.
            <TabsTrigger key={tab.id} value={tab.id} className="px-3 sm:px-4">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <TabsContent
        value={activeTab}
        className="flex w-full min-w-0 flex-col [&>*:last-child]:flex-1"
      >
        {children}
      </TabsContent>
    </Tabs>
  );
}
