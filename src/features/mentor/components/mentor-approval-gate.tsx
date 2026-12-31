"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AccessNotice } from "@/components/ui/access-notice";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useMentorApplicationStatus } from "@/features/mentor/onboarding/hooks/use-onboarding";
import { usePermissions } from "@/hooks/use-permissions";
import { ROLES } from "@/lib/auth/roles";

/**
 * Keeps mentor tools closed until the mentor application is approved, and
 * says so. Other roles that can open these pages (admins) pass through.
 */
export function MentorApprovalGate({ children }: { children: ReactNode }) {
  const { hasRole, isLoading: rolesLoading } = usePermissions();
  const isMentor = hasRole([ROLES.MENTOR]);
  const { data, isLoading, error, refetch } =
    useMentorApplicationStatus(isMentor);

  if (rolesLoading || (isMentor && isLoading)) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (isMentor && error) {
    return (
      <QueryErrorState
        title="Couldn't check your mentor application"
        error={error}
        onRetry={() => refetch()}
      />
    );
  }

  if (isMentor && data?.status !== "APPROVED") {
    return (
      <AccessNotice
        title="This opens once you're approved as a mentor"
        description={
          data?.status === "PENDING"
            ? "Your application is still being reviewed. You can keep using µLearn as a learner in the meantime."
            : "Your mentor application isn't approved. Open it to see its status and what to do next."
        }
        action={
          <Button asChild>
            <Link href="/dashboard/profile">View your application</Link>
          </Button>
        }
      />
    );
  }

  return children;
}
