"use client";

import { useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { SectionErrorFallback } from "@/components/ui/errors/SectionErrorFallback";
import {
  ActiveQuests,
  EliteLeaders,
  InternFootnote,
  InternHeader,
  InternStatsCards,
  LeaveFormDialog,
  QuestLog,
} from "@/features/intern";

export function InternDashboardPageClient() {
  const [isLeaveOpen, setIsLeaveOpen] = useState(false);

  return (
    <div className="w-full space-y-4">
      <ErrorBoundary FallbackComponent={SectionErrorFallback}>
        <InternHeader onApplyLeave={() => setIsLeaveOpen(true)} />
      </ErrorBoundary>

      <ErrorBoundary FallbackComponent={SectionErrorFallback}>
        <InternStatsCards />
      </ErrorBoundary>

      <ActiveQuests />

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <ErrorBoundary FallbackComponent={SectionErrorFallback}>
            <QuestLog />
          </ErrorBoundary>
        </div>
        <ErrorBoundary FallbackComponent={SectionErrorFallback}>
          <EliteLeaders />
        </ErrorBoundary>
      </div>

      <InternFootnote />

      <LeaveFormDialog open={isLeaveOpen} onOpenChange={setIsLeaveOpen} />
    </div>
  );
}
