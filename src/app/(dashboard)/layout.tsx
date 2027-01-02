/**
 * Dashboard Layout
 *
 * 📍 src/app/(dashboard)/layout.tsx
 *
 * Layout for dashboard and protected routes.
 * Includes sidebar navigation, onboarding guard, and RBAC unauthorized handler.
 */

import { readFile } from "node:fs/promises";
import path from "node:path";
import { type ReactNode, Suspense } from "react";
import { UnauthorizedHandler } from "@/components/auth";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { AppTopbar } from "@/components/dashboard/app-topbar";
import { DashboardOverlays } from "@/components/dashboard/dashboard-overlays";
import { DashboardSidebarProvider } from "@/components/dashboard/sidebar-provider";
import { DashboardContent } from "@/components/layout/dashboard-content";
import { getWhatsNew } from "@/lib/whats-new";
import { OnboardingGuard } from "./onboarding-guard";
import { getSeenVersion, markWhatsNewSeen } from "./whats-new-actions";

interface DashboardLayoutProps {
  children: ReactNode;
}

/** The newest release, unless this browser has already seen it. */
async function getUnseenRelease() {
  const [changelog, seenVersion] = await Promise.all([
    readFile(path.join(process.cwd(), "CHANGELOG.md"), "utf8").catch(() => ""),
    getSeenVersion(),
  ]);
  const release = getWhatsNew(changelog);
  return release?.version === seenVersion ? null : release;
}

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const release = await getUnseenRelease();
  const hasHighlights = (release?.highlights.length ?? 0) > 0;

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
          <AppTopbar
            unseenVersion={hasHighlights ? undefined : release?.version}
            onWhatsNewSeen={markWhatsNewSeen}
          />
          <AppSidebar />
          <DashboardContent>
            {/* Shows "no access" for ?unauthorized=true redirects */}
            <Suspense fallback={null}>
              <UnauthorizedHandler>{children}</UnauthorizedHandler>
            </Suspense>
          </DashboardContent>
          <DashboardOverlays
            release={hasHighlights ? release : null}
            onWhatsNewSeen={markWhatsNewSeen}
          />
        </div>
      </DashboardSidebarProvider>
    </OnboardingGuard>
  );
}
