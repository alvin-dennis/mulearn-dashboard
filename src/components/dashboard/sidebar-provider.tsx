"use client";

import { type ReactNode, useEffect, useState } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { useUIStore } from "@/stores/ui-store";

/** Tablets and small laptops: the full sidebar would take a third of the page. */
const NARROW_QUERY = "(min-width: 768px) and (max-width: 1279px)";

export function DashboardSidebarProvider({
  children,
}: {
  children: ReactNode;
}) {
  const savedOpen = useUIStore((s) => s.isSidebarExpanded);
  const setSavedOpen = useUIStore((s) => s.setSidebarExpanded);
  const [isNarrow, setIsNarrow] = useState(false);
  // Between 768 and 1279px the sidebar starts as the icon rail. Opening it
  // there is temporary and never changes the saved desktop choice.
  const [narrowOpen, setNarrowOpen] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(NARROW_QUERY);
    const update = () => {
      setIsNarrow(query.matches);
      setNarrowOpen(false);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <SidebarProvider
      open={isNarrow ? narrowOpen : savedOpen}
      onOpenChange={isNarrow ? setNarrowOpen : setSavedOpen}
      style={
        {
          "--sidebar-width": "15rem",
        } as React.CSSProperties
      }
      className="contents"
    >
      {children}
    </SidebarProvider>
  );
}
