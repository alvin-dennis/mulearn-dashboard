/**
 * Search Layout
 *
 * 📍 src/app/(dashboard)/dashboard/search/layout.tsx
 *
 * Each tab renders its own header, since the titles differ.
 */

import { type ReactNode, Suspense } from "react";
import { SearchPageSkeleton } from "@/features/search";

interface SearchLayoutProps {
  children: ReactNode;
}

export default function SearchLayout({ children }: SearchLayoutProps) {
  return <Suspense fallback={<SearchPageSkeleton />}>{children}</Suspense>;
}
