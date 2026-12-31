/**
 * Create Circle Action
 *
 * 📍 src/features/learning-circle/components/create-circle-action.tsx
 *
 * The Create Circle button with the data its form needs. A circle belongs to
 * the creator's own college, so people without one are told to add it.
 */

"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useInterestGroupsList, useUserProfile } from "@/features/profile";
import { CreateCircleModal } from "./create-circle-modal";

interface CreateCircleActionProps {
  /** Interest group chosen when the form opens. */
  defaultIgId?: string;
}

export function CreateCircleAction({ defaultIgId }: CreateCircleActionProps) {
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

  if (igLoading || profileLoading) {
    return <Skeleton className="h-10 w-32 rounded-full" />;
  }

  if (igError || profileError) {
    return (
      <p className="text-sm text-destructive">
        Couldn't load the create form. Refresh the page.
      </p>
    );
  }

  if (!profile?.college_id || !profile.college_code) {
    return (
      <p className="self-center text-sm text-muted-foreground">
        Add a college to your profile to create a circle.
      </p>
    );
  }

  return (
    <CreateCircleModal
      interestGroups={
        igData?.interestGroup.map(({ id, name }) => ({ id, name })) ?? []
      }
      organizations={[{ id: profile.college_id, title: profile.college_code }]}
      defaultIgId={defaultIgId}
    />
  );
}
