"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface SearchTab {
  label: string;
  href: string;
}

interface SearchTabsClientProps {
  tabs: SearchTab[];
}

export function SearchTabsClient({ tabs }: SearchTabsClientProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="What to search"
      className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-muted p-1"
    >
      {tabs.map((tab) => {
        const isActive = pathname === tab.href.split("?")[0];
        return (
          <Link
            key={tab.label}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              isActive
                ? "bg-brand-blue text-on-brand"
                : "text-foreground/70 hover:text-foreground",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
