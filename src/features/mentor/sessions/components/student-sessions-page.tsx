"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUserProfile } from "@/features/profile";
import { AvailableSessionsList } from "./available-sessions-list";
import { MyInvitedSessionsList } from "./my-invited-sessions-list";
import { MyRequestsList } from "./my-requests-list";
import { RequestSessionDialog } from "./request-session-dialog";

export function StudentSessionsPage() {
  const [requestOpen, setRequestOpen] = useState(false);
  const { data: profile } = useUserProfile();
  // A request always goes to one of the learner's interest groups.
  const hasNoGroups =
    !!profile && !(profile.interest_groups ?? []).some((ig) => ig.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <>
            My <span className="text-brand-blue">sessions</span>
          </>
        }
        description="Live time with mentors from your interest groups."
        action={
          <div className="flex flex-col items-start gap-1 sm:items-end">
            <Button
              onClick={() => setRequestOpen(true)}
              disabled={hasNoGroups}
              aria-describedby={
                hasNoGroups ? "request-session-hint" : undefined
              }
            >
              <Plus className="w-4 h-4 mr-2" />
              Request Session
            </Button>
            {hasNoGroups && (
              <p
                id="request-session-hint"
                className="text-xs text-muted-foreground"
              >
                <Link
                  href="/dashboard/profile"
                  className="font-medium text-brand-blue underline underline-offset-4"
                >
                  Choose an interest group
                </Link>{" "}
                first. Its mentors answer your requests.
              </p>
            )}
          </div>
        }
      />

      <Tabs defaultValue="available">
        <TabsList>
          <TabsTrigger value="available">Available</TabsTrigger>
          <TabsTrigger value="requests">My Requests</TabsTrigger>
          <TabsTrigger value="history">History &amp; Invites</TabsTrigger>
        </TabsList>

        <TabsContent value="available" className="mt-4">
          <AvailableSessionsList />
        </TabsContent>

        <TabsContent value="requests" className="mt-4">
          <MyRequestsList />
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <MyInvitedSessionsList />
        </TabsContent>
      </Tabs>

      <RequestSessionDialog open={requestOpen} onOpenChange={setRequestOpen} />
    </div>
  );
}
