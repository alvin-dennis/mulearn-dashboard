/**
 * Learning Circle List Page
 *
 * 📍 src/app/(dashboard)/dashboard/learning-circle/page.tsx
 *
 * Main page showing all learning circles.
 */

import type { Metadata } from "next";
import { PageBanner } from "@/components/ui/page-banner";
import {
  CircleInvitesLink,
  CircleList,
  CreateCircleAction,
} from "@/features/learning-circle";

export const metadata: Metadata = {
  title: "Learning Circle",
  description: "Join or create learning circles to collaborate with others.",
};

export default function LearningCirclePage() {
  return (
    <div className="space-y-4">
      <PageBanner
        title={
          <>
            Join a <span className="text-brand-blue">Learning Circle</span>
          </>
        }
        description="Join or create learning circles to collaborate with others"
        illustration="/images/illustrations/group-discussion.svg"
      >
        <CreateCircleAction />
        <CircleInvitesLink />
      </PageBanner>

      <CircleList />
    </div>
  );
}
