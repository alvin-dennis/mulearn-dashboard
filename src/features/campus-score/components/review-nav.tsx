"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Banner } from "./page-parts";

export const REVIEW_BASE = "/dashboard/management/campus-score";

const TABS = [
  { href: REVIEW_BASE, label: "Submissions" },
  { href: `${REVIEW_BASE}/cvp-tasks`, label: "Volunteer tasks" },
  { href: `${REVIEW_BASE}/logs`, label: "Activity log", adminOnly: true },
];

/** Page title plus the links between the three reviewer lists. */
export function ReviewHeader({
  isAdmin,
  action,
}: {
  isAdmin: boolean;
  action?: ReactNode;
}) {
  const pathname = usePathname();
  return (
    <div className="space-y-4">
      <Banner
        title="Campus Score Review"
        description="Review the work campuses submit and publish volunteer tasks."
        action={action}
      />
      <nav
        aria-label="Campus Score Review sections"
        className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-muted p-1"
      >
        {TABS.filter((tab) => isAdmin || !tab.adminOnly).map((tab) => {
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "bg-brand-blue text-on-brand shadow"
                  : "text-foreground/70 hover:text-foreground",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
