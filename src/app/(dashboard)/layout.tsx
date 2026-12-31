/**
 * Dashboard Layout
 *
 * 📍 src/app/(dashboard)/layout.tsx
 *
 * Layout for dashboard and protected routes.
 * Includes sidebar navigation, onboarding guard, and RBAC unauthorized handler.
 */

import { type ReactNode, Suspense } from "react";
import { UnauthorizedHandler } from "@/components/auth";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { AppTopbar } from "@/components/dashboard/app-topbar";
import { DashboardOverlays } from "@/components/dashboard/dashboard-overlays";
import { DashboardSidebarProvider } from "@/components/dashboard/sidebar-provider";
import { DashboardContent } from "@/components/layout/dashboard-content";
import { getLatestChangelogEntry, shouldShowWhatsNew } from "@/lib/whats-new";
import { OnboardingGuard } from "./onboarding-guard";
import {
  dismissWhatsNew,
  getWhatsNewState,
  markWhatsNewSeen,
} from "./whats-new-actions";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const [entry, state] = await Promise.all([
    getLatestChangelogEntry(),
    getWhatsNewState(),
  ]);
  const shouldShow = shouldShowWhatsNew(entry, state);

  return (
    <OnboardingGuard>
      <DashboardSidebarProvider>
        <div className="min-h-screen bg-background">
          <a
            href="#content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:rounded-full focus:bg-brand-blue focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-on-brand"
          >
            Skip to content
          </a>
          <AppTopbar />
          <AppSidebar />
          <DashboardContent>
            {/* Shows "no access" for ?unauthorized=true redirects */}
            <Suspense fallback={null}>
              <UnauthorizedHandler>{children}</UnauthorizedHandler>
            </Suspense>
          </DashboardContent>
          <DashboardOverlays
            entry={entry}
            whatsNewOpen={shouldShow}
            onWhatsNewSeen={markWhatsNewSeen}
            onWhatsNewDismiss={dismissWhatsNew}
          />
        </div>
      </DashboardSidebarProvider>
    </OnboardingGuard>
  );
}
