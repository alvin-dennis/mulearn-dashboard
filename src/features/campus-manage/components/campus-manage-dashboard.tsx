"use client";

import {
  Activity,
  CalendarRange,
  type LucideIcon,
  Trophy,
  UserRound,
  Users,
} from "lucide-react";
import Link from "next/link";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatPanel } from "@/components/ui/stat-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useIncomingCollaborations } from "@/features/company-jobs/hooks";
import { cn } from "@/lib/utils";
import {
  useCampusEvents,
  useCampusOverview,
  useDownloadStudentCsv,
  useUnverifiedOrgLinks,
} from "../hooks";
import type { CampusOverview } from "../types";
import { ChaptersSection } from "./chapters-section";
import { EventsTab, NO_EVENT_FILTERS } from "./events-tab";
import { ExecomSection } from "./execom-section";
import { MembersTab, NO_MEMBER_FILTERS } from "./members-tab";
import { OverviewTab } from "./overview-tab";
import { SocialPresenceCard } from "./social-presence-card";
import { TransferEnablerDialog } from "./transfer-enabler-dialog";
import { TransferLeadDialog } from "./transfer-lead-dialog";
import { UnverifiedOrgLinksTable } from "./unverified-org-links-table";

function RoleHolder({
  title,
  name,
  action,
}: {
  title: string;
  name: string | null;
  action: ReactNode;
}) {
  return (
    <li className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <Avatar>
        <AvatarFallback className="bg-brand-blue/10 text-brand-blue">
          <UserRound className="size-5" aria-hidden="true" />
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-foreground wrap-anywhere">
          {name ?? "Not assigned"}
        </p>
        <p className="text-xs text-muted-foreground">{title}</p>
      </div>
      {action}
    </li>
  );
}

/** Something waiting for the lead, with the button that opens it. */
function Notice({
  icon: Icon,
  title,
  description,
  action,
  isUrgent = false,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action: ReactNode;
  isUrgent?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-wrap items-center gap-3 rounded-2xl p-4",
        isUrgent
          ? "bg-warning/10 text-warning"
          : "bg-brand-blue/10 text-brand-blue",
      )}
    >
      <Icon className="size-5 shrink-0" aria-hidden="true" />
      <div className="min-w-40 flex-1">
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-sm text-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

function CampusStats({ overview }: { overview: CampusOverview }) {
  return (
    <StatPanel
      label="Campus in numbers"
      stats={[
        { label: "Total Karma", value: overview.totalKarma.toLocaleString() },
        {
          label: "Global Rank",
          value: overview.rank ? `#${overview.rank}` : "-",
        },
        { label: "7-Day Karma", value: overview.karma7Day.toLocaleString() },
        { label: "30-Day Karma", value: overview.karma30Day.toLocaleString() },
        {
          label: "Total Members",
          value: overview.totalMembers.toLocaleString(),
        },
        {
          label: "Active Members",
          value: overview.activeMembers.toLocaleString(),
        },
        {
          label: "IG Chapters",
          value: overview.igChaptersCount.toLocaleString(),
        },
      ]}
    />
  );
}

export function CampusManageDashboard() {
  const [tab, setTab] = useState("overview");
  // Kept here so switching tabs doesn't lose them.
  const [memberFilters, setMemberFilters] = useState(NO_MEMBER_FILTERS);
  const [eventFilters, setEventFilters] = useState(NO_EVENT_FILTERS);

  const { data: overview, error, refetch } = useCampusOverview();
  const { data: allEvents } = useCampusEvents(NO_EVENT_FILTERS);
  const { data: unverified } = useUnverifiedOrgLinks({ page: 1, perPage: 1 });
  const { data: collaborations } = useIncomingCollaborations();
  const downloadCsv = useDownloadStudentCsv();

  const waitingCount = unverified?.pagination.count ?? 0;
  const invites = (collaborations ?? []).filter(
    ({ status }) => status === "PENDING",
  );
  const inviters = [
    ...new Set(invites.flatMap(({ company_name }) => company_name ?? [])),
  ];

  const tabs = [
    { value: "overview", label: "Overview" },
    { value: "members", label: "Members", count: overview?.totalMembers },
    { value: "events", label: "Events", count: allEvents?.pagination.count },
    { value: "execom", label: "Execom & Chapters" },
    { value: "verification", label: "Link Verification", count: waitingCount },
    { value: "social", label: "Social Links" },
  ];

  const exportCsv = () =>
    downloadCsv.mutate(
      {
        alumni: memberFilters.alumni,
        ig: memberFilters.ig || undefined,
        category: memberFilters.category || undefined,
      },
      { onSuccess: () => toast.success("Student details exported") },
    );

  return (
    <div className="space-y-4">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">
            Campus <span className="text-brand-blue">Dashboard</span>
          </h1>
          {overview ? (
            <p className="mt-1 text-sm text-muted-foreground">
              {[overview.collegeName, overview.campusCode, overview.campusZone]
                .filter((part) => part !== "-")
                .join(" · ")}
            </p>
          ) : (
            !error && <Skeleton className="mt-2 h-4 w-64 rounded-full" />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {overview?.orgId && (
            <Button asChild variant="outline">
              <Link href={`/dashboard/campus/${overview.orgId}`}>
                View public page
              </Link>
            </Button>
          )}
          <Button
            disabled={downloadCsv.isPending}
            title="Uses the filters set in the Members tab"
            onClick={exportCsv}
          >
            {downloadCsv.isPending ? "Exporting…" : "Export CSV"}
          </Button>
        </div>
      </header>

      {overview ? (
        <>
          <div className="flex flex-col gap-4 lg:flex-row">
            <Card className="flex-1 justify-center rounded-2xl p-4 shadow-none">
              <ul className="divide-y divide-border">
                <RoleHolder
                  title="Campus Lead"
                  name={overview.campusLead}
                  action={
                    <TransferLeadDialog
                      currentLead={overview.campusLead}
                      trigger={
                        <Button variant="outline" size="sm">
                          Transfer
                        </Button>
                      }
                    />
                  }
                />
                <RoleHolder
                  title="Lead Enabler"
                  name={overview.enabler}
                  action={
                    <TransferEnablerDialog
                      currentEnabler={overview.enabler}
                      trigger={
                        <Button variant="outline" size="sm">
                          Transfer
                        </Button>
                      }
                    />
                  }
                />
              </ul>
            </Card>
            {(waitingCount > 0 || invites.length > 0) && (
              <div className="flex flex-1 flex-col gap-3">
                {waitingCount > 0 && (
                  <Notice
                    isUrgent
                    icon={Users}
                    title={`${waitingCount.toLocaleString()} ${waitingCount === 1 ? "person is" : "people are"} waiting for link verification`}
                    description="They say they belong to your campus."
                    action={
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setTab("verification")}
                      >
                        Review
                      </Button>
                    }
                  />
                )}
                {invites.length > 0 && (
                  <Notice
                    icon={CalendarRange}
                    title={`${invites.length} collaboration ${invites.length === 1 ? "invite" : "invites"}`}
                    description={
                      inviters.length > 0
                        ? `From ${inviters.slice(0, 2).join(", ")}${inviters.length > 2 ? " and others" : ""}.`
                        : "Companies want to work with your campus."
                    }
                    action={
                      <Button asChild variant="outline" size="sm">
                        <Link href="/dashboard/collaborations/incoming">
                          Open
                        </Link>
                      </Button>
                    }
                  />
                )}
              </div>
            )}
          </div>
          <CampusStats overview={overview} />
        </>
      ) : error ? (
        <QueryErrorState
          title="Couldn't load your campus overview"
          error={error}
          onRetry={() => refetch()}
        />
      ) : (
        <div className="space-y-4" aria-busy="true">
          <div className="grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-36 w-full rounded-2xl" />
            <Skeleton className="h-36 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-28 w-full rounded-3xl" />
        </div>
      )}

      <Tabs value={tab} onValueChange={setTab} className="gap-4">
        <TabsList className="flex-wrap justify-start rounded-3xl">
          {tabs.map(({ value, label, count }) => (
            <TabsTrigger key={value} value={value}>
              {label}
              {Boolean(count) && (
                <span className="tabular-nums">{count?.toLocaleString()}</span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="overview">
          <OverviewTab />
        </TabsContent>
        <TabsContent value="members">
          <MembersTab
            orgId={overview?.orgId}
            filters={memberFilters}
            onFiltersChange={setMemberFilters}
          />
        </TabsContent>
        <TabsContent value="events">
          <EventsTab filters={eventFilters} onFiltersChange={setEventFilters} />
        </TabsContent>
        <TabsContent value="execom">
          <div className="grid items-start gap-6 xl:grid-cols-2">
            <ExecomSection />
            <ChaptersSection />
          </div>
        </TabsContent>
        <TabsContent value="verification">
          <UnverifiedOrgLinksTable />
        </TabsContent>
        <TabsContent value="social">
          {overview ? (
            <SocialPresenceCard links={overview.socialLinks} />
          ) : error ? (
            <QueryErrorState
              title="Couldn't load your social links"
              error={error}
              onRetry={() => refetch()}
            />
          ) : (
            <Skeleton className="h-48 w-full rounded-2xl" />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
