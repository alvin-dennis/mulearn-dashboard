"use client";

import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  CreateCircleModal,
  useActiveInvites,
} from "@/features/learning-circle";
import { useInterestGroupsList, useUserProfile } from "@/features/profile";

export function LearningCircleHeader() {
  const {
    data: igData,
    isLoading: igLoading,
    isError: igError,
  } = useInterestGroupsList();
  const {
    data: profile,
    isLoading: profileLoading,
    isError: profileError,
  } = useUserProfile();

  const { activeInvitesCount } = useActiveInvites();

  const interestGroups =
    igData?.interestGroup?.map((ig) => ({ id: ig.id, name: ig.name })) ?? [];

  const userOrganization =
    profile?.college_id && profile?.college_code
      ? [{ id: profile.college_id, title: profile.college_code }]
      : [];

  const isFormDataLoading = igLoading || profileLoading;
  const hasError = igError || profileError;
  const hasUserOrg = userOrganization.length > 0;

  if (isFormDataLoading) {
    return <Spinner className="size-4 text-muted-foreground" />;
  }

  if (hasError) {
    return (
      <div className="flex items-center gap-2 text-destructive">
        <AlertTriangle className="h-4 w-4" />
        <span className="text-sm">
          Couldn't load the create form. Refresh the page.
        </span>
      </div>
    );
  }

  if (!hasUserOrg) {
    return (
      <p className="text-sm text-muted-foreground">
        Add a college to your profile to create a circle.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" asChild>
        <Link href="/dashboard/learning-circle/invites">
          Invites ({activeInvitesCount})
        </Link>
      </Button>
      <CreateCircleModal
        interestGroups={interestGroups}
        organizations={userOrganization}
      />
    </div>
  );
}
