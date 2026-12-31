"use client";

import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { SearchCardsSkeleton } from "./SearchResults";
import { SearchTabsClient } from "./SearchTabsClient";

const TABS = [
  { label: "Learners", href: "/dashboard/search/students" },
  { label: "Mentors", href: "/dashboard/search/mentors" },
  { label: "Campuses", href: "/dashboard/search/campuses" },
];

interface SearchHeaderProps {
  title: ReactNode;
  /** Goes along when people switch tabs. */
  searchQuery: string;
  /** The search box and any filters. */
  children: ReactNode;
}

export function SearchHeader({
  title,
  searchQuery,
  children,
}: SearchHeaderProps) {
  const suffix = searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : "";
  return (
    <div className="space-y-4">
      <PageHeader
        title={title}
        description="Browse and connect with members across our global community to share knowledge and grow together."
      />
      <SearchTabsClient
        tabs={TABS.map((tab) => ({ ...tab, href: `${tab.href}${suffix}` }))}
      />
      {children}
    </div>
  );
}

/** Keeps the search in the address, so it survives a reload or a shared link. */
export function useSearchAddress(params: Record<string, string | undefined>) {
  const router = useRouter();
  const pathname = usePathname();
  const search = new URLSearchParams(
    Object.entries(params).filter((entry): entry is [string, string] =>
      Boolean(entry[1]),
    ),
  ).toString();

  useEffect(() => {
    router.replace(search ? `${pathname}?${search}` : pathname, {
      scroll: false,
    });
  }, [search, pathname, router]);
}

/** Shown while a search page itself loads. */
export function SearchPageSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="h-4 w-full max-w-xl" />
      <Skeleton className="h-11 w-72 max-w-full rounded-full" />
      <Skeleton className="h-10 w-full rounded-full sm:max-w-md" />
      <SearchCardsSkeleton />
    </div>
  );
}
