import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BackLink } from "@/components/ui/back-link";
import { hasAnyRole } from "@/lib/auth/permissions";
import { requireAuth } from "@/lib/auth/server";
import { SYSTEM_ITEMS } from "@/lib/management-sections";
import { ManagementList, ManagementRow } from "../management-list";

export const metadata: Metadata = {
  title: "System & Configurations | Management",
  description: "Configure point distribution, system diagnostics, and types.",
};

export default async function SystemPage() {
  const user = await requireAuth();

  const visibleItems = SYSTEM_ITEMS.filter((item) =>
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
            System & Configurations
          </h1>
          <p className="mt-1 text-muted-foreground">
            Manage point distribution, error reports, and dynamic categories.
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
