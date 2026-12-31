import type { Metadata } from "next";
import { MentorApprovalGate } from "@/features/mentor/components/mentor-approval-gate";
import { SessionsPage } from "@/features/mentor/sessions/components/sessions-page";

export const metadata: Metadata = {
  title: "Mentor Sessions",
  description: "View and manage your mentoring sessions.",
};

export default function MentorSessionsRoute() {
  return (
    <MentorApprovalGate>
      <SessionsPage />
    </MentorApprovalGate>
  );
}
