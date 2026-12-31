import type { Metadata } from "next";
import { CompanyCollaborationsPageClient } from "@/features/company-jobs/components/collaborations/company-collaborations-client";

export const metadata: Metadata = {
  title: "Company Collaborations",
  description:
    "Explore joint corporate initiatives, hackathons, and task sponsorships.",
};

export default function CompanyCollaborationsPage() {
  return <CompanyCollaborationsPageClient />;
}
