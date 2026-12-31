"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useUserProfile } from "@/features/profile";
import { AccountIdentity } from "@/features/settings/components/account-identity";

/** Whose password is about to change. Not shown if the profile won't load. */
export function SigningInCard() {
  const { data: profile, isError } = useUserProfile();
  if (isError && !profile) return null;

  return (
    <Card className="gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Signing in as</CardTitle>
      </CardHeader>
      <CardContent>
        <AccountIdentity profile={profile} />
      </CardContent>
    </Card>
  );
}
