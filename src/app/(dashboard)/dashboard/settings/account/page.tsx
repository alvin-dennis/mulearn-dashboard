import { BackLink } from "@/components/ui/back-link";
import { PageHeader } from "@/components/ui/page-header";
import { ChangePasswordForm } from "./change-password-form";
import { SigningInCard } from "./signing-in-card";

export const metadata = { title: "Change Password" };

export default function ChangePasswordPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <BackLink href="/dashboard/settings">Settings</BackLink>
        <PageHeader
          title={
            <>
              Change <span className="text-brand-blue">Password</span>
            </>
          }
          description="Enter your current password, then a new password, and confirm it to change."
        />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <ChangePasswordForm />
        <SigningInCard />
      </div>
    </div>
  );
}
