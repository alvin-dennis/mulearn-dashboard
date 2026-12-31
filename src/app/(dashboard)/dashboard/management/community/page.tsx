import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BackLink } from "@/components/ui/back-link";
import { hasAnyRole } from "@/lib/auth/permissions";
import { requireAuth } from "@/lib/auth/server";
import { COMMUNITY_ITEMS } from "@/lib/management-sections";
import { ManagementList, ManagementRow } from "../management-list";

export const metadata: Metadata = {
  title: "Community Settings | Management",
  description:
    "Configure interest groups, college levels, locations, channels, and integrations.",
};

export default async function CommunitySettingsPage() {
  const user = await requireAuth();

  const visibleItems = COMMUNITY_ITEMS.filter((item) =>
    hasAnyRole(user.roles, item.roles),
  );

  if (visibleItems.length === 0) {
    redirect("/dashboard/management?unauthorized=true");
  }

  return (
    <div className="space-y-8 py-6">
      <div className="space-y-4">
        <BackLink href="/dashboard/management">Management</BackLink>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Community Settings
          </h1>
          <p className="mt-1 text-muted-foreground">
            Configure interest groups, college levels, locations, channels, and
            integrations.
          </p>
        </div>
      </div>

      <ManagementList>
        {visibleItems.map((item) => (
          <ManagementRow key={item.href} item={item} />
        ))}
      </ManagementList>
    </div>
  );
}
