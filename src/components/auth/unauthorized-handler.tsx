/**
 * Unauthorized Handler
 *
 * 📍 src/components/auth/unauthorized-handler.tsx
 *
 * The proxy and server guards send people without the right role to a page
 * with `?unauthorized=true`. This shows a "no access" page there instead of
 * that page's content, so they know what happened and where to go next.
 */

"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { StateDisplay } from "@/components/ui/state-display";

export function UnauthorizedHandler({ children }: { children: ReactNode }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  if (searchParams.get("unauthorized") !== "true") return children;

  return (
    <StateDisplay
      variant="no-access"
      titleAs="h1"
      title="You don't have access to this page"
      description="It's for a role your account doesn't have. If you think you should have it, ask your campus lead or the µLearn team."
      action={
        <Button asChild>
          <Link href={pathname}>
            {pathname === "/dashboard" ? "Go to Home" : "Go back"}
          </Link>
        </Button>
      }
    />
  );
}
