/**
 * Profile Sidebar Component
 *
 * 📍 src/features/profile/components/profile-sidebar.tsx
 *
 * The owner's settings and quick actions, below the identity card.
 */

"use client";

import { ChevronRight, type LucideIcon, Plug, Settings } from "lucide-react";
import Link from "next/link";
import { useUserInfo } from "@/features/auth/hooks/use-session";
import { ROLES } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";
import type { UserProfile } from "../schemas";
import { ProfileSettings } from "./profile-settings";

interface ProfileSidebarProps {
  profile: UserProfile;
  /**
   * Grows the last card so this column ends level with the tabs column. Only
   * for sections of a similar height; beside a long table it would leave a
   * tall empty card.
   */
  fillHeight?: boolean;
}

const CARD_CLASS = "rounded-2xl border border-border bg-card p-4 sm:p-5";

function QuickAction({
  href,
  icon: Icon,
  label,
  description,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  description: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="flex items-center gap-3 rounded-xl py-2.5 outline-none hover:text-brand-blue focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
          <Icon className="size-4" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{label}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        <ChevronRight
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      </Link>
    </li>
  );
}

export function ProfileSidebar({
  profile,
  fillHeight = false,
}: ProfileSidebarProps) {
  const { data: userInfo } = useUserInfo();
  // Company accounts don't submit tasks, so they never need Discord.
  const needsDiscord =
    userInfo?.exist_in_guild === false &&
    !profile.roles.includes(ROLES.COMPANY);

  return (
    <div
      className={cn(
        "flex h-full flex-col gap-4",
        fillHeight && "lg:[&>*:last-child]:flex-1",
      )}
    >
      <div className={CARD_CLASS}>
        <ProfileSettings isPublic={profile.is_public ?? null} />
      </div>

      <div className={CARD_CLASS}>
        <h2 className="mb-1 text-base font-semibold text-foreground">
          Quick Actions
        </h2>
        <ul className="divide-y divide-border">
          {needsDiscord && (
            <QuickAction
              href="/dashboard/connect-discord"
              icon={Plug}
              label="Connect Discord"
              description="Needed to submit tasks and earn karma"
            />
          )}
          <QuickAction
            href="/dashboard/settings"
            icon={Settings}
            label="Account Settings"
            description="Password and campus"
          />
        </ul>
      </div>
    </div>
  );
}
