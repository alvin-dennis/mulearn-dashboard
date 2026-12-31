"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { CampusContentCards } from "./campus-content-cards";
import { GysCards } from "./gys-cards";
import { OfficeHoursCards } from "./office-hours-cards";

const PROGRAMMES = [
  {
    value: "office-hours",
    label: "Office Hours",
    description: "Ask an industry guest anything",
    tone: "bg-brand-blue/10 text-brand-blue data-[state=active]:border-brand-blue",
  },
  {
    value: "salt-mango-tree",
    label: "Salt Mango Tree",
    description: "Campus stories, live",
    tone: "bg-destructive/10 text-destructive data-[state=active]:border-destructive",
  },
  {
    value: "inspiration-station",
    label: "Inspiration Station Radio",
    description: "Listen to people who made it",
    tone: "bg-brand-purple/10 text-brand-purple data-[state=active]:border-brand-purple",
  },
  {
    value: "grab-your-superpowers",
    label: "Grab Your Superpowers",
    description: "Learn one skill from a peer",
    tone: "bg-success/10 text-success data-[state=active]:border-success",
  },
] as const;

type Programme = (typeof PROGRAMMES)[number]["value"];

interface WeeklyTwitchesViewerProps {
  /** From the address, so a programme can be linked to. */
  initialTab?: string;
}

export function WeeklyTwitchesViewer({
  initialTab,
}: WeeklyTwitchesViewerProps) {
  const [activeTab, setActiveTab] = useState<Programme>(
    PROGRAMMES.find((programme) => programme.value === initialTab)?.value ??
      "office-hours",
  );

  const handleTabChange = (value: string) => {
    setActiveTab(value as Programme);
    window.history.replaceState(null, "", `?tab=${value}`);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={
          <>
            Weekly <span className="text-brand-blue">Twitches</span>
          </>
        }
        description="Live µLearn programmes you can join every week."
      />

      <Tabs value={activeTab} onValueChange={handleTabChange} className="gap-5">
        <TabsPrimitive.List
          aria-label="Programme"
          className="grid grid-cols-2 gap-3 xl:grid-cols-4"
        >
          {PROGRAMMES.map((programme) => (
            <TabsPrimitive.Trigger
              key={programme.value}
              value={programme.value}
              className={cn(
                "cursor-pointer rounded-2xl border-2 border-transparent p-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring sm:p-4",
                programme.tone,
              )}
            >
              <span className="block font-display text-base leading-snug font-bold">
                {programme.label}
              </span>
              <span className="mt-1 block text-xs text-foreground sm:text-sm">
                {programme.description}
              </span>
            </TabsPrimitive.Trigger>
          ))}
        </TabsPrimitive.List>

        <TabsContent value="office-hours">
          <OfficeHoursCards />
        </TabsContent>
        <TabsContent value="salt-mango-tree">
          <CampusContentCards contentType="smt" />
        </TabsContent>
        <TabsContent value="inspiration-station">
          <CampusContentCards contentType="isr" />
        </TabsContent>
        <TabsContent value="grab-your-superpowers">
          <GysCards />
        </TabsContent>
      </Tabs>
    </div>
  );
}
