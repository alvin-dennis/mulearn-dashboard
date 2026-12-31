import type { Metadata } from "next";
import { BackLink } from "@/components/ui/back-link";
import { hasAnyRole } from "@/lib/auth/permissions";
import { ADMIN_ROLES, MANAGEMENT_ROLES } from "@/lib/auth/roles";
import { requireRole } from "@/lib/auth/server";
import { FeaturesClient } from "./features-client";

export const metadata: Metadata = {
  title: "Features | System & Configurations",
  description: "Manage system feature flags and toggles.",
};

export default async function FeaturesPage() {
  const user = await requireRole(MANAGEMENT_ROLES);

  return (
    <div className="space-y-8 py-6">
      <div className="space-y-4">
        <BackLink href="/dashboard/management/system">
          System & Configurations
        </BackLink>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Features</h1>
          <p className="mt-1 text-muted-foreground">
            Configure system feature flags, status, and toggles.
          </p>
        </div>
      </div>

      <FeaturesClient isAdmin={hasAnyRole(user.roles, ADMIN_ROLES)} />
    </div>
  );
}
