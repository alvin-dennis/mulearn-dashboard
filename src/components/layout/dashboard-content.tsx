/**
 * Dashboard Content Wrapper
 *
 * 📍 src/components/layout/dashboard-content.tsx
 *
 * Client component that wraps dashboard content.
 * Dynamically adjusts left margin based on sidebar state.
 */

"use client";

import type { ReactNode } from "react";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

interface DashboardContentProps {
  children: ReactNode;
}

export function DashboardContent({ children }: DashboardContentProps) {
  const { state } = useSidebar();
  const isSidebarExpanded = state === "expanded";

  return (
    <main
      id="content"
      tabIndex={-1}
      className={cn(
        "min-h-screen w-full overflow-x-clip outline-none transition-[padding-left] duration-200 ease-linear",
        // One flat page with a single gutter: 16px on phones, 24px above.
        "px-4 pt-22 pb-6 md:pr-6 md:pt-23",
        // The sidebar becomes a fixed rail at md (768px+), so the content must
        // offset from md — not lg — otherwise tablets (768–1023px) render the
        // content underneath the sidebar (left edge cropped).
        // Sidebar width (240px / 48px) + the same 24px gutter.
        isSidebarExpanded ? "md:pl-66" : "md:pl-18",
      )}
    >
      {children}
    </main>
  );
}
