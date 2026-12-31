import type { Metadata } from "next";
import { BackLink } from "@/components/ui/back-link";
import { ADMIN_ROLES } from "@/lib/auth/roles";
import { requireRole } from "@/lib/auth/server";
import { TASK_ITEMS } from "@/lib/management-sections";
import { ManagementList, ManagementRow } from "../management-list";

export const metadata: Metadata = {
  title: "Task Hub | Management",
  description:
    "Configure task lists, creation, types, bulk imports, and verifications.",
};

export default async function TaskHubPage() {
  await requireRole(ADMIN_ROLES);

  return (
    <div className="space-y-8 py-6">
      <div className="space-y-4">
        <BackLink href="/dashboard/management">Management</BackLink>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Task Hub</h1>
          <p className="mt-1 text-muted-foreground">
            Configure tasks, templates, verifications, and csv uploads.
          </p>
        </div>
      </div>

      <ManagementList>
        {TASK_ITEMS.map((item) => (
          <ManagementRow key={item.href} item={item} />
        ))}
      </ManagementList>
    </div>
  );
}
