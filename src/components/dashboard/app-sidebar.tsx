"use client";

import { ChevronDown, Lock, LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { VersionBadge } from "@/components/ui/version-badge";
// Direct imports on purpose: the sidebar renders on every page, and feature
// barrels aren't tree-shaken in this build (no package.json "sideEffects"), so
// importing @/features/company-jobs here would add ~800 KB of JS to most routes.
import { useCompanyAccess } from "@/features/company-jobs/hooks/use-company-access";
import { useCompanyProfile } from "@/features/company-jobs/hooks/use-company-profile";
import { useFilteredNav } from "@/hooks/use-filtered-nav";
import {
  findActiveHref,
  isCompanyFeatureItem,
  isMentorFeatureItem,
  NAV_SUBGROUP_LABELS,
  type NavGroup,
  type NavItem,
  type NavSubgroupId,
} from "@/lib/nav-config";
import { cn } from "@/lib/utils";
import { LogoutDialog } from "./logout-dialog";

export function AppSidebar() {
  const pathname = usePathname();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const { state, isMobile, setOpenMobile } = useSidebar();
  const { resolvedTheme } = useTheme();
  const {
    mainItems,
    managementItems,
    managementGroups,
    defaultOpenGroup,
    expandAll,
    isMentorPending,
    bottomItems,
  } = useFilteredNav();
  // Dropdown state lives in memory only: the sidebar stays mounted across
  // navigation, so it survives page changes and resets on a full reload.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  const isCollapsed = state === "collapsed" && !isMobile;

  // Only an owner's company can be unverified: co-admin and company-mentor
  // access exists for verified companies only.
  const { role: companyRole } = useCompanyAccess();
  const isCompanyOwner = companyRole === "owner";
  const { profile: companyProfile } = useCompanyProfile({
    enabled: isCompanyOwner,
  });
  const isCompanyUnverified =
    !!companyProfile && companyProfile.status !== "verified";

  const activeHref = useMemo(
    () =>
      findActiveHref(pathname, [
        ...mainItems,
        ...managementItems,
        ...bottomItems,
      ]),
    [pathname, mainItems, managementItems, bottomItems],
  );

  const handleNavClick = useCallback(() => {
    if (isMobile) {
      setOpenMobile(false);
    }
  }, [isMobile, setOpenMobile]);

  const isPathWithin = useCallback(
    (href: string) => pathname === href || pathname.startsWith(`${href}/`),
    [pathname],
  );

  const toggle = (id: string, currentlyOpen: boolean) =>
    setToggled((prev) => ({ ...prev, [id]: !currentlyOpen }));

  // Opening a page reveals its workspace. Keyed on the pathname only (groups
  // are read through a ref), so a nav recompute never re-opens a workspace the
  // user just collapsed.
  const groupsRef = useRef(managementGroups);
  groupsRef.current = managementGroups;
  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname is the intended trigger
  useEffect(() => {
    const current = groupsRef.current.find((group) =>
      group.items.some((item) => isPathWithin(item.href)),
    );
    if (current) setToggled((prev) => ({ ...prev, [current.id]: true }));
  }, [pathname]);

  const renderNavItem = (item: NavItem) => {
    const active = item.href === activeHref;

    // Locked until the company is verified / the mentor is approved. The row
    // stays a link: the page itself explains why it isn't open yet.
    const lockReason =
      isCompanyOwner && isCompanyUnverified && isCompanyFeatureItem(item)
        ? "Opens once your company is verified"
        : isMentorPending && isMentorFeatureItem(item)
          ? "Opens once you're approved as a mentor"
          : undefined;
    const lockId = lockReason ? `nav-lock-${item.id}` : undefined;
    const chip = lockReason ? "Pending" : item.badge;

    const Icon = lockReason ? Lock : item.icon;

    return (
      <SidebarMenuItem key={item.id}>
        <SidebarMenuButton
          asChild
          isActive={active}
          tooltip={lockReason ? `${item.title}: ${lockReason}` : item.title}
          className={cn(
            "h-auto gap-3 rounded-xl px-3 py-2 transition-all",
            active
              ? "!bg-brand-blue !text-on-brand"
              : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
          )}
        >
          <Link
            href={item.linkHref ?? item.href}
            prefetch={false}
            aria-current={active ? "page" : undefined}
            aria-describedby={lockId}
            onClick={handleNavClick}
          >
            <Icon className="size-5 shrink-0" />
            <span className="flex min-w-0 flex-1 items-center justify-between gap-2 whitespace-nowrap text-sm font-medium">
              <span className="truncate">{item.title}</span>
              {chip && (
                <Badge
                  variant="secondary"
                  className="shrink-0 px-2 py-0 text-xs"
                >
                  {chip}
                </Badge>
              )}
            </span>
          </Link>
        </SidebarMenuButton>
        {lockReason && (
          <span id={lockId} className="sr-only">
            {lockReason}
          </span>
        )}
      </SidebarMenuItem>
    );
  };

  const renderGroupItems = (group: NavGroup) => {
    // The company list is long; split it once it grows past a handful of rows.
    if (group.id !== "company" || group.items.length <= 6) {
      return group.items.map(renderNavItem);
    }
    return (Object.keys(NAV_SUBGROUP_LABELS) as NavSubgroupId[]).flatMap(
      (subgroup) => {
        const items = group.items.filter((item) => item.subgroup === subgroup);
        if (items.length === 0) return [];
        return [
          <li
            key={`sub-${subgroup}`}
            className="px-3 pt-2 text-xs font-medium text-muted-foreground group-data-[collapsible=icon]:sr-only"
          >
            {NAV_SUBGROUP_LABELS[subgroup]}
          </li>,
          ...items.map(renderNavItem),
        ];
      },
    );
  };

  const renderManagement = () => {
    // A single workspace: expanded, nothing to toggle. With two or more,
    // each is a dropdown below.
    if (expandAll) {
      return managementGroups.map((group) => (
        <SidebarGroup key={group.id} className="p-0 pt-2">
          {isCollapsed && <SidebarSeparator className="mx-0 mb-2" />}
          <SidebarGroupLabel className={cn(isCollapsed && "sr-only")}>
            {group.label}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {renderGroupItems(group)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ));
    }

    // One workspace starts open (staff: Management, others: their own), the
    // rest closed; the user's toggle (and landing on a page inside a
    // workspace) overrides that.
    return managementGroups.map((group) => {
      const open =
        isCollapsed || (toggled[group.id] ?? group.id === defaultOpenGroup);
      return (
        <SidebarGroup key={group.id} className="p-0 pt-2">
          {isCollapsed && <SidebarSeparator className="mx-0 mb-2" />}
          <SidebarGroupLabel asChild className={cn(isCollapsed && "sr-only")}>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => toggle(group.id, open)}
              className="w-full cursor-pointer justify-between hover:text-sidebar-foreground"
            >
              {group.label}
              <ChevronDown
                className={cn("transition-transform", !open && "-rotate-90")}
              />
            </button>
          </SidebarGroupLabel>
          {open && (
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {renderGroupItems(group)}
              </SidebarMenu>
            </SidebarGroupContent>
          )}
        </SidebarGroup>
      );
    });
  };

  return (
    <Sidebar
      collapsible="icon"
      variant="sidebar"
      className="!top-[68px] !h-[calc(100svh-68px)] !z-40 *:!rounded-none"
    >
      {isMobile && (
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-background">
          <Link
            href="/dashboard"
            className="flex items-center"
            onClick={handleNavClick}
          >
            <Image
              src={resolvedTheme === "dark" ? "/logo-dark.webp" : "/logo.webp"}
              alt="µLearn"
              width={100}
              height={32}
              priority
              style={{ height: "auto" }}
              className="h-7 w-auto"
            />
          </Link>
          <SidebarTrigger className="rounded-full w-9 h-9 text-muted-foreground" />
        </div>
      )}
      <SidebarContent
        className={cn(
          "gap-0 group-data-[collapsible=icon]:overflow-y-auto",
          isCollapsed ? "p-2" : "p-3",
        )}
      >
        {/* Common pages: always visible, the same for every role. */}
        <SidebarGroup className="p-0">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {mainItems.map(renderNavItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* What the person's roles add, in dropdowns. */}
        {renderManagement()}
      </SidebarContent>

      <SidebarFooter className={isCollapsed ? "p-2" : "px-3 py-2"}>
        {bottomItems.length > 0 && (
          <SidebarMenu className="gap-1">
            {bottomItems.map(renderNavItem)}
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Logout"
                onClick={() => setIsLogoutOpen(true)}
                className="h-auto cursor-pointer gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="size-5 shrink-0" />
                <span>Logout</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
        {!isCollapsed && (
          <div className="flex flex-col gap-0.5 px-3 text-xs text-muted-foreground">
            <VersionBadge />
            <span>© {new Date().getFullYear()} µLearn Foundation</span>
          </div>
        )}
        <LogoutDialog open={isLogoutOpen} onOpenChange={setIsLogoutOpen} />
      </SidebarFooter>
    </Sidebar>
  );
}
