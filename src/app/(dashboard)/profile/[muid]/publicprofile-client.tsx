/**
 * Public Profile Page (Client Component)
 *
 * View another user's public profile.
 */

"use client";

import Link from "next/link";
import { useState } from "react";
import { ApiError } from "@/api";
import Loader from "@/app/loading";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import {
  isNotFoundError,
  QueryErrorState,
} from "@/components/ui/query-error-state";
import { StateDisplay } from "@/components/ui/state-display";
import { usePublicCompanyProfile } from "@/features/company-jobs";
import { CompanyPublicView } from "@/features/company-jobs/components";
import {
  Achievements,
  Badges,
  BasicDetails,
  KarmaHistory,
  MuVoyage,
  ProfileHeader,
  ProfileIdentity,
  ProfileLayout,
  ProfileSidebar,
  ProfileStats,
  type ProfileTab,
  ProfileTabs,
  useEditableProfile,
  usePublicProfile,
  usePublicUserLevels,
  usePublicUserLog,
  useUserProfile,
} from "@/features/profile";
import { ProjectsTab } from "@/features/projects";
import { getApiResponseError } from "@/hooks/use-get-error";
import { ROLES } from "@/lib/auth/roles";

interface PublicProfilePageClientProps {
  muid: string;
}

export function PublicProfilePageClient({
  muid: muidParam,
}: PublicProfilePageClientProps) {
  const decodedMuid = decodeURIComponent(muidParam);

  // Companies use slugs (e.g. techcorp-india), users use MUIDs (e.g. john@mulearn)
  // MUIDs always contain an '@'. Slugs never do.
  const isCompanySlug = !decodedMuid.includes("@");

  const companySlug = isCompanySlug ? decodedMuid.toLowerCase() : "";
  const muid = isCompanySlug ? "" : decodedMuid;

  const [activeTab, setActiveTab] = useState<ProfileTab>("basic-details");

  const companyQuery = usePublicCompanyProfile(companySlug);
  const studentQuery = usePublicProfile(muid);

  const {
    data: userLog,
    isLoading: isLoadingLog,
    error: logError,
    refetch: refetchLog,
  } = usePublicUserLog(muid);
  const {
    data: userLevels,
    isLoading: isLoadingLevels,
    error: levelsError,
    refetch: refetchLevels,
  } = usePublicUserLevels(muid);
  const { data: viewer } = useUserProfile();
  // UserProfileSerializer (backing both viewer and the viewed `profile`) never
  // includes email — it's shared with the public-profile response. The only
  // endpoint that returns the current user's real email is the editable-profile
  // one, so that's what Issue VC needs when this is the viewer's own page.
  const { data: editableProfile } = useEditableProfile();

  // Calculate month difference for avg karma
  const getMonthDifference = (joined: string | undefined): number => {
    if (!joined) return 1;
    const startDate = new Date(joined.slice(0, 10));
    const endDate = new Date();
    return Math.max(
      1,
      (endDate.getFullYear() - startDate.getFullYear()) * 12 +
        (endDate.getMonth() - startDate.getMonth()),
    );
  };

  // Get current level as number
  const getCurrentLevel = (level: string | null | undefined): number => {
    if (!level) return 1;
    const match = level.match(/\d+/);
    return match ? Number.parseInt(match[0], 10) : 1;
  };

  // 1. Render company view immediately if company data loaded successfully
  if (companyQuery.data) {
    return <CompanyPublicView slug={companySlug || decodedMuid} />;
  }

  // 2. Wait if company query is still loading
  if (companyQuery.isLoading && isCompanySlug) {
    return <Loader />;
  }

  // 3. Wait if student query is still loading
  if (studentQuery.isLoading && !isCompanySlug) {
    return <Loader />;
  }

  const profile = studentQuery.data;

  // 4. A server or network failure can be retried; it doesn't mean "not found"
  const failedQuery = isCompanySlug ? companyQuery : studentQuery;
  const isDenied =
    failedQuery.error instanceof ApiError && failedQuery.error.status === 403;
  if (
    failedQuery.error &&
    !isDenied &&
    !isNotFoundError(failedQuery.error) &&
    !profile
  ) {
    return (
      <QueryErrorState
        title="Couldn't load this profile"
        error={failedQuery.error}
        onRetry={() => failedQuery.refetch()}
      />
    );
  }

  // 5. Not found, or private
  if (studentQuery.isError || !profile) {
    // Your own profile always exists, so here it can only be private.
    const isOwnPrivate = !!viewer?.muid && viewer.muid === muid;
    return (
      <StateDisplay
        variant={isOwnPrivate ? "no-access" : "not-found"}
        titleAs="h1"
        title={
          isOwnPrivate
            ? "Your profile is private"
            : "This profile isn't available"
        }
        description={
          isOwnPrivate
            ? "Turn on Public Profile in your profile settings to share it."
            : getApiResponseError(failedQuery.error, {
                fallback: "It may be private, or the link may be wrong.",
              })
        }
        action={
          <>
            {isOwnPrivate && (
              <Button asChild>
                <Link href="/dashboard/profile">Go to my profile</Link>
              </Button>
            )}
            <Button asChild variant={isOwnPrivate ? "outline" : "default"}>
              <Link href="/dashboard/search/students">Search people</Link>
            </Button>
          </>
        }
      />
    );
  }

  // 6. Fallback check for company role on student profile
  if (profile.roles.includes(ROLES.COMPANY)) {
    return <CompanyPublicView userProfile={profile} slug={muid} />;
  }

  const monthDifference = getMonthDifference(profile.joined);
  const currentLevel = getCurrentLevel(profile.level);
  const isOwnProfile =
    !!viewer?.muid && !!profile?.muid && viewer.muid === profile.muid;

  return (
    <ProfileLayout
      cover={
        <>
          <BackLink href="/dashboard/search/students" className="mb-2">
            Search
          </BackLink>
          <ProfileHeader profile={profile} isOwnProfile={isOwnProfile} />
        </>
      }
      identity={
        <ProfileIdentity profile={profile} isOwnProfile={isOwnProfile} />
      }
      aside={isOwnProfile ? <ProfileSidebar profile={profile} /> : undefined}
    >
      <ProfileStats profile={profile} monthDifference={monthDifference} />
      <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab}>
        {activeTab === "basic-details" && (
          <BasicDetails
            profile={profile}
            userLog={userLog}
            isLoading={isLoadingLog}
            logError={logError}
            onRetryLog={() => refetchLog()}
            isOwnProfile={isOwnProfile}
          />
        )}
        {activeTab === "karma-history" &&
          (logError && !userLog ? (
            <QueryErrorState
              title="Couldn't load the karma history"
              error={logError}
              onRetry={() => refetchLog()}
            />
          ) : (
            <KarmaHistory userLog={userLog} isLoading={isLoadingLog} />
          ))}
        {activeTab === "mu-voyage" &&
          (levelsError && !userLevels ? (
            <QueryErrorState
              title="Couldn't load the levels"
              error={levelsError}
              onRetry={() => refetchLevels()}
            />
          ) : (
            <MuVoyage
              userLevels={userLevels}
              currentLevel={currentLevel}
              isLoading={isLoadingLevels}
            />
          ))}
        {activeTab === "achievements" && (
          <Achievements
            muid={profile.muid}
            userName={profile.full_name}
            userEmail={isOwnProfile ? editableProfile?.email : undefined}
            isOwnProfile={isOwnProfile}
          />
        )}
        {activeTab === "badges" && (
          <Badges muid={muid} isOwnProfile={isOwnProfile} />
        )}
        {activeTab === "projects" && (
          <ProjectsTab
            muid={muid}
            ownerMuid={muid}
            currentUserId={viewer?.id ?? null}
            isOwnProfile={isOwnProfile}
          />
        )}
      </ProfileTabs>
    </ProfileLayout>
  );
}
