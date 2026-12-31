"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUserInfo } from "@/features/auth/hooks/use-session";
import { usePermissions } from "@/hooks/use-permissions";
import { CAMPUS_MANAGEMENT_ROLES, ROLES } from "@/lib/auth";
import { CompanyHome } from "./company-home";
import { EnablerHome } from "./enabler-home";
import { MentorHome } from "./mentor-home";
import { MuLearnerHome } from "./mulearner-home";
import { VerificationStatusBanner } from "./verification-status-banner";

function _RoleComingSoon({ roleName }: { roleName: string }) {
  return (
    <div className="flex min-h-100 items-center justify-center rounded-2xl border bg-card shadow-sm">
      <div className="space-y-2 text-center">
        <p className="text-lg font-semibold text-foreground">
          {roleName} Dashboard
        </p>
        <p className="text-sm text-muted-foreground">Coming soon</p>
      </div>
    </div>
  );
}

function HomeLoadingSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-5 gap-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-48 rounded-2xl" />
      <div className="grid grid-cols-2 gap-5">
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}

/** Opens on the campus the person runs. Their own learning is one tab away. */
function DualRoleHome({ roles }: { roles: readonly string[] }) {
  const isEnabler = roles.some((r) => r.toLowerCase().includes("enabler"));

  return (
    <Tabs defaultValue="campus" className="gap-4">
      <TabsList aria-label="Home view">
        <TabsTrigger value="campus">
          {isEnabler ? "Enabler" : "Campus Lead"}
        </TabsTrigger>
        <TabsTrigger value="student">
          {isEnabler ? "Learner" : "Student"}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="campus">
        <EnablerHome />
      </TabsContent>
      <TabsContent value="student">
        <MuLearnerHome />
      </TabsContent>
    </Tabs>
  );
}

export function HomePage() {
  const { roles, isLoading } = usePermissions();
  const { data: userInfo } = useUserInfo();

  if (isLoading) return <HomeLoadingSkeleton />;

  const hasRole = (role: string) =>
    roles.some((r) => r.toLowerCase() === role.toLowerCase());

  const isCampusRole = roles.some((r) =>
    (CAMPUS_MANAGEMENT_ROLES as readonly string[]).some(
      (role) => role.toLowerCase() === r.toLowerCase(),
    ),
  );
  const isStudent = roles.some((r) =>
    [ROLES.STUDENT, ROLES.PRE_MEMBER].some(
      (role) => role.toLowerCase() === r.toLowerCase(),
    ),
  );
  const isDualRole = isCampusRole && isStudent;

  const renderHome = () => {
    if (hasRole(ROLES.MENTOR)) return <MentorHome />;
    if (hasRole(ROLES.COMPANY)) return <CompanyHome />;
    if (isDualRole) return <DualRoleHome roles={roles} />;
    if (isCampusRole) return <EnablerHome />;
    return <MuLearnerHome />;
  };

  return (
    <div className="space-y-5">
      <VerificationStatusBanner roles={userInfo?.roles ?? []} />
      {renderHome()}
    </div>
  );
}
