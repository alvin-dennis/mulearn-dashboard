"use client";

import { LogOut, Settings, Sparkles, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { ThemeMenuItem, ThemeToggle } from "@/app/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserInfo } from "@/features/auth/hooks/use-session";
import { useCompanyProfile } from "@/features/company-jobs/hooks";
import { PersonaSwitcher } from "@/features/mentor/components/persona-switcher";
import {
  GameProgressBar,
  LevelCard,
} from "@/features/mujourney/components/GameProgressBar";
import { NotificationPopover } from "@/features/notification";
import { useIsMobile } from "@/hooks/use-mobile";
import { ROLES } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { LogoutDialog } from "./logout-dialog";

/** Menu rows are easier to tap on phones. */
const MENU_ITEM = "max-md:min-h-11 max-md:rounded-xl";

function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

interface AppTopbarProps {
  /** A patch-only release this browser hasn't seen yet. */
  unseenVersion?: string;
  onWhatsNewSeen: (version: string) => Promise<void>;
}

export function AppTopbar({ unseenVersion, onWhatsNewSeen }: AppTopbarProps) {
  const [mounted, setMounted] = useState(false);
  const { data, isLoading, dataUpdatedAt } = useUserInfo();
  const [openedVersion, setOpenedVersion] = useState<string>();
  const showDot = !!unseenVersion && unseenVersion !== openedVersion;
  const { resolvedTheme } = useTheme();
  // Phones get the level and the theme switch in the account menu instead.
  const isMobile = useIsMobile();

  useEffect(() => {
    setMounted(true);
  }, []);

  const [isLogoutOpen, setIsLogoutOpen] = useState(false);

  // Company accounts: show the company profile (name + logo) in the topbar,
  // not the logged-in creator's personal details. Gated so the company
  // profile is only fetched for users with the Company role.
  const isCompany = data?.roles?.includes(ROLES.COMPANY) ?? false;
  const isMentor = data?.roles?.includes(ROLES.MENTOR) ?? false;
  const { profile: companyProfile } = useCompanyProfile({ enabled: isCompany });
  const companyStatus = isCompany ? companyProfile?.status : undefined;

  const displayName =
    isCompany && companyProfile?.name ? companyProfile.name : data?.full_name;
  const displayImage =
    isCompany && companyProfile?.logo
      ? companyProfile.logo
      : data?.profile_pic
        ? `${data.profile_pic}?v=${dataUpdatedAt}`
        : undefined;
  const displaySubtitle = isCompany ? "Company" : (data?.muid ?? "");

  const handleWhatsNew = () => {
    if (!unseenVersion) return;
    setOpenedVersion(unseenVersion);
    void onWhatsNewSeen(unseenVersion);
  };

  const avatar = (
    <Avatar className="w-8 h-8 shrink-0">
      <AvatarImage src={displayImage} alt={displayName ?? ""} />
      <AvatarFallback className="text-xs font-semibold">
        {getInitials(displayName ?? "")}
      </AvatarFallback>
    </Avatar>
  );

  return (
    <header className="fixed top-0 left-0 right-0 z-[50] h-17 bg-background border-b border-border flex items-center px-4 md:pr-6 justify-between gap-2 sm:gap-4">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="rounded-full w-9 h-9 text-muted-foreground" />
        <Link href="/dashboard" className="flex items-center">
          <Image
            src={
              mounted && resolvedTheme === "dark"
                ? "/logo-dark.webp"
                : "/logo.webp"
            }
            alt="µLearn"
            width={100}
            height={32}
            priority
            style={{ height: "auto" }}
            className="h-7 w-auto"
          />
        </Link>
      </div>

      <div className="flex items-center gap-2">
        {mounted && data && !isCompany && <GameProgressBar />}
        {companyStatus && (
          <Badge
            variant={companyStatus === "verified" ? "success" : "warning"}
            className="hidden sm:inline-flex"
          >
            {companyStatus === "verified" ? "Verified" : "Not verified yet"}
          </Badge>
        )}
        {mounted && isMentor && <PersonaSwitcher />}
        {/* Visitors have no account menu, so phones keep the button for them. */}
        <ThemeToggle
          className={cn((!mounted || isLoading || data) && "max-md:hidden")}
        />
        {/* Signed-in users only: its queries are private, and a 401 for a
            visitor on a public page would redirect them to /login. */}
        {mounted && data && <NotificationPopover />}
        {!mounted || isLoading ? (
          <div className="flex items-center gap-2 pr-1">
            <Skeleton className="w-8 h-8 rounded-full" />
            <div className="hidden sm:flex flex-col gap-1">
              <Skeleton className="w-20 h-3 rounded" />
              <Skeleton className="w-14 h-2.5 rounded" />
            </div>
          </div>
        ) : data ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={
                  showDot ? "Account menu, new updates" : "Account menu"
                }
                className="flex items-center pr-1 rounded-full cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="relative">
                  {avatar}
                  {showDot && (
                    <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-brand-blue ring-2 ring-background" />
                  )}
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-56 max-md:w-72 max-md:rounded-2xl max-md:p-2"
            >
              <DropdownMenuLabel className="flex items-center gap-3">
                {isMobile && avatar}
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-sm font-semibold truncate">
                    {displayName}
                  </span>
                  <span className="text-xs font-normal text-muted-foreground">
                    {displaySubtitle}
                  </span>
                </span>
              </DropdownMenuLabel>
              {isMobile && !isCompany && <LevelCard />}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className={MENU_ITEM}>
                <Link href="/dashboard/profile">
                  <UserRound className="mr-2 h-4 w-4" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className={MENU_ITEM}>
                <Link href="/dashboard/settings">
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                asChild
                className={MENU_ITEM}
                onSelect={handleWhatsNew}
              >
                <Link href="/dashboard/changelog">
                  <Sparkles className="mr-2 h-4 w-4" />
                  What&apos;s new
                  {showDot && (
                    <span className="ml-auto size-2 rounded-full bg-brand-blue" />
                  )}
                </Link>
              </DropdownMenuItem>
              {isMobile && <ThemeMenuItem className={MENU_ITEM} />}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className={MENU_ITEM}
                onSelect={() => setIsLogoutOpen(true)}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <div className="flex items-center gap-2 pr-1">
            <Link
              href="/login"
              className="text-sm font-medium px-3 py-1.5 rounded-full whitespace-nowrap text-foreground hover:bg-muted transition-colors"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="text-sm font-medium px-3 py-1.5 rounded-full whitespace-nowrap bg-brand-blue text-on-brand hover:bg-brand-blue/90 transition-colors"
            >
              Sign up
            </Link>
          </div>
        )}
      </div>
      <LogoutDialog open={isLogoutOpen} onOpenChange={setIsLogoutOpen} />
    </header>
  );
}
