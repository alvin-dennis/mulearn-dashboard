import type { Metadata } from "next";
import { BackLink } from "@/components/ui/back-link";
import { HiringTable } from "@/features/career-labs";
import { MANAGEMENT_ROLES } from "@/lib/auth/roles";
import { requireRole } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Career Labs | Management",
  description: "Manage hiring postings shown on the homepage.",
};

export default async function CareerLabsPage() {
  await requireRole(MANAGEMENT_ROLES);

  return (
    <div className="space-y-6 py-6">
      <BackLink href="/dashboard/management/homepage">Homepage</BackLink>
      <HiringTable />
    </div>
  );
}
