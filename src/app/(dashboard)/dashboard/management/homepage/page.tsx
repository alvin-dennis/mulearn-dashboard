import { Briefcase } from "lucide-react";
import type { Metadata } from "next";
import { BackLink } from "@/components/ui/back-link";
import { MANAGEMENT_ROLES } from "@/lib/auth/roles";
import { requireRole } from "@/lib/auth/server";
import {
  ManagementList,
  ManagementRow,
  type ManagementRowItem,
} from "../management-list";

export const metadata: Metadata = {
  title: "Homepage | Management",
  description: "Manage content sections shown on the public homepage.",
};

const HOMEPAGE_ITEMS: ManagementRowItem[] = [
  {
    title: "Career Labs",
    description: "Manage hiring postings shown on the homepage.",
    href: "/dashboard/management/homepage/career-labs",
    icon: Briefcase,
    iconBg: "bg-primary/15 text-primary",
  },
];

export default async function HomepagePage() {
  await requireRole(MANAGEMENT_ROLES);

  return (
    <div className="space-y-8 py-6">
      <div className="space-y-4">
        <BackLink href="/dashboard/management">Management</BackLink>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Homepage</h1>
          <p className="mt-1 text-muted-foreground">
            Manage content sections shown on the public homepage.
          </p>
        </div>
      </div>

      <ManagementList>
        {HOMEPAGE_ITEMS.map((item) => (
          <ManagementRow key={item.href} item={item} />
        ))}
      </ManagementList>
    </div>
  );
}
