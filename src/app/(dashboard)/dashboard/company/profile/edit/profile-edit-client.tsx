"use client";

import { BackLink } from "@/components/ui/back-link";
import { useCompanyProfile } from "@/features/company-jobs/hooks/use-company-profile";
import { ProfileStepper } from "@/features/company-profile";

function ProfileEditContent() {
  const { profile, isLoading } = useCompanyProfile();

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!profile) return null;

  return <ProfileStepper profile={profile} />;
}

export function EditProfilePageClient() {
  return (
    <div className="space-y-6">
      <div className="min-w-0">
        <BackLink href="/dashboard/profile" className="mb-2">
          Profile
        </BackLink>
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Edit Company Profile
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Update your company information across 4 sections
        </p>
      </div>

      <ProfileEditContent />
    </div>
  );
}
