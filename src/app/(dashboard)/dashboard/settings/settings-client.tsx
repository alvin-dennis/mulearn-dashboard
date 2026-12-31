"use client";

import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { RoleGate } from "@/components/auth/role-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useEditableProfile, useUserProfile } from "@/features/profile";
import { AccountIdentity } from "@/features/settings/components/account-identity";
import { CAMPUS_SETTINGS_ROLES } from "@/lib/auth/roles";

export function SettingsClient() {
  const profileQuery = useUserProfile();
  const editableQuery = useEditableProfile();
  const profile = profileQuery.data;
  const editable = editableQuery.data;
  const department = editable?.department;
  const hasFailed = profileQuery.isError && !profile;

  return (
    <div className="space-y-6">
      <PageHeader
        title={<span className="text-brand-blue">Settings</span>}
        description="Manage your account and organization details."
      />

      {hasFailed ? (
        <QueryErrorState
          title="We couldn't load your details"
          error={profileQuery.error}
          onRetry={() => profileQuery.refetch()}
        />
      ) : (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <AccountIdentity profile={profile} hasLevel />
          <Button asChild variant="outline" className="w-fit">
            <Link href="/dashboard/profile">Open profile</Link>
          </Button>
        </div>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <SettingCard
          title="Account"
          description="Change your password."
          href="/dashboard/settings/account"
          action="Change password"
        >
          <CurrentValue
            label="Email"
            value={editable?.email}
            isLoading={editableQuery.isLoading}
          />
        </SettingCard>

        <RoleGate allowedRoles={CAMPUS_SETTINGS_ROLES}>
          <SettingCard
            title="Campus"
            description="Change your campus details."
            href="/dashboard/settings/organization"
            action="Change campus"
          >
            <CurrentValue
              label="College"
              value={profile?.college_code}
              isLoading={profileQuery.isLoading}
            />
            <CurrentValue
              label="Department"
              value={department?.title ?? department?.name}
              isLoading={editableQuery.isLoading}
            />
          </SettingCard>
        </RoleGate>
      </div>

      <Card className="rounded-2xl py-4 shadow-none">
        <CardContent className="flex flex-wrap items-center gap-4 px-4 sm:px-6">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1 basis-52">
            <h2 className="text-sm font-semibold">
              Public profile, Open to Work and Open to Gigs
            </h2>
            <p className="text-sm text-muted-foreground">
              These live on your profile
            </p>
          </div>
          <div className="flex items-center gap-3">
            {profile?.is_public != null && (
              <Badge variant={profile.is_public ? "success" : "secondary"}>
                {profile.is_public ? "Public" : "Private"}
              </Badge>
            )}
            <Button asChild variant="outline">
              <Link href="/dashboard/profile">
                Open profile
                <span className="sr-only"> to change these</span>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface SettingCardProps {
  title: string;
  description: string;
  href: string;
  action: string;
  /** The current values. */
  children: ReactNode;
}

function SettingCard({
  title,
  description,
  href,
  action,
  children,
}: SettingCardProps) {
  return (
    <Card className="gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <dl className="flex flex-wrap gap-x-10 gap-y-4">{children}</dl>
        <Button asChild>
          <Link href={href}>{action}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

interface CurrentValueProps {
  label: string;
  value?: string | null;
  isLoading: boolean;
}

/** One current value. Hidden when the account doesn't have it. */
function CurrentValue({ label, value, isLoading }: CurrentValueProps) {
  if (!isLoading && !value) return null;
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-semibold wrap-anywhere">
        {isLoading ? <Skeleton className="h-5 w-32" /> : value}
      </dd>
    </div>
  );
}
