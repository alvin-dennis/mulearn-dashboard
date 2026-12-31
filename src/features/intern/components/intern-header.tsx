"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageBanner } from "@/components/ui/page-banner";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserInfo, useUserProfile } from "@/features/auth";
import { parseLevelNumber } from "@/features/profile";
import { useInternOverview, useTimesheetToday } from "../hooks/use-intern";

interface StatusStyle {
  label: string;
  /** What the status means, shown as the badge tooltip. */
  hint: string;
  variant: BadgeProps["variant"];
}

// The four values the backend can send in `intern_status`
// (utils/types.py InternStatus). ON_LEAVE only comes from approved leave,
// AT_RISK is set by a Lead or Admin, INACTIVE means the tenure ended.
const STATUS_STYLES: Record<string, StatusStyle> = {
  ACTIVE: {
    label: "Active",
    hint: "You're an active intern",
    variant: "success",
  },
  AT_RISK: {
    label: "At risk",
    hint: "Your lead has flagged you as at risk",
    variant: "warning",
  },
  ON_LEAVE: {
    label: "On leave",
    hint: "You're on approved leave",
    variant: "purple",
  },
  INACTIVE: {
    label: "Inactive",
    hint: "Your internship is no longer active",
    variant: "secondary",
  },
};

function statusFor(status: string | undefined): StatusStyle | null {
  if (!status) return null;
  return (
    STATUS_STYLES[status] ?? {
      ...STATUS_STYLES.INACTIVE,
      label: status.replaceAll("_", " ").toLowerCase(),
    }
  );
}

function formatJoinDate(value: string | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
}

function BlueBadge({ children }: { children: ReactNode }) {
  return (
    <Badge className="bg-brand-blue/10 text-brand-blue shadow-none hover:bg-brand-blue/10">
      {children}
    </Badge>
  );
}

function BannerSkeleton() {
  return (
    <div className="flex items-center justify-between gap-6 rounded-3xl bg-brand-blue/5 p-5 md:px-7">
      <div className="min-w-0 flex-1 space-y-3">
        <Skeleton className="h-10 w-72 max-w-full" />
        <Skeleton className="h-6 w-40 rounded-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-10 w-32 rounded-full" />
          <Skeleton className="h-10 w-36 rounded-full" />
        </div>
      </div>
      <Skeleton className="hidden size-40 rounded-3xl md:block" />
    </div>
  );
}

export function InternHeader({ onApplyLeave }: { onApplyLeave: () => void }) {
  const { data: userInfo, isLoading: isUserLoading } = useUserInfo();
  const { data: profile, isLoading: isProfileLoading } = useUserProfile();
  const { data: overview, isLoading: isOverviewLoading } = useInternOverview();
  const { data: timesheetToday, isLoading: isTimesheetLoading } =
    useTimesheetToday();

  if (
    isUserLoading ||
    isProfileLoading ||
    isOverviewLoading ||
    isTimesheetLoading
  ) {
    return <BannerSkeleton />;
  }

  const userDisplayName =
    profile?.full_name ||
    userInfo?.full_name ||
    profile?.muid ||
    userInfo?.muid ||
    "";
  const teamName = overview?.team?.name;
  const status = statusFor(overview?.status);
  // The API sends a string like "lvl3"; falls back to level 1 when missing.
  const userLevel = parseLevelNumber(profile?.level);
  const joined = formatJoinDate(overview?.join_date);

  let message: ReactNode = null;
  let actions = (
    <>
      <Button asChild>
        <Link href="/dashboard/intern/timesheet">Fill timesheet</Link>
      </Button>
      <Button type="button" variant="outline" onClick={onApplyLeave}>
        Apply for leave
      </Button>
    </>
  );

  if (overview?.status === "INACTIVE") {
    message = (
      <>
        <strong className="text-foreground">
          Your internship is no longer active.
        </strong>{" "}
        You can still read your history.
      </>
    );
    actions = (
      <Button asChild>
        <Link href="/dashboard/intern/quest-log">Activity Log</Link>
      </Button>
    );
  } else if (overview?.status === "AT_RISK") {
    message = (
      <>
        <strong className="text-foreground">
          Your lead has flagged you as at risk.
        </strong>{" "}
        See the reason and talk to them.
      </>
    );
    actions = (
      <>
        {actions}
        <Button asChild variant="outline">
          <Link href="/dashboard/intern/team">View my team</Link>
        </Button>
      </>
    );
  } else if (timesheetToday === null) {
    message = "Today's timesheet isn't in yet. Two minutes is enough.";
  } else if (timesheetToday) {
    message = "Today's timesheet is in.";
  }

  return (
    <PageBanner
      illustration="/images/illustrations/intern-checklist.svg"
      title={
        <>
          Welcome,{" "}
          <span className="text-brand-blue">{userDisplayName || "Intern"}</span>
          .
        </>
      }
      description={
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {teamName && <BlueBadge>{teamName}</BlueBadge>}
            {status && (
              <Badge variant={status.variant} title={status.hint}>
                <span className="sr-only">Status: </span>
                {status.label}
              </Badge>
            )}
            <BlueBadge>Level {userLevel}</BlueBadge>
            {joined && <BlueBadge>Intern since {joined}</BlueBadge>}
          </div>
          {message && <p>{message}</p>}
        </div>
      }
    >
      {actions}
    </PageBanner>
  );
}
