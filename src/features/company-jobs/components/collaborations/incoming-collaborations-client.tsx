"use client";

import { BriefcaseBusiness } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { PageBanner } from "@/components/ui/page-banner";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { RemoteImage } from "@/components/ui/remote-image";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { formatShortDate } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import {
  useDiscoverCollaborations,
  useIncomingCollaborations,
  useRespondCollaboration,
} from "../../hooks/use-company-collaborations";
import { useLeadTargets } from "../../hooks/use-lead-targets";
import {
  COLLAB_TARGET_LABELS,
  COLLAB_TYPE_LABELS,
} from "../../lib/collaboration-payload";
import type { CompanyCollaboration } from "../../types";

const PAGE_SIZES = [10, 20, 50];
const DESCRIPTION =
  "text-sm whitespace-pre-line text-muted-foreground wrap-anywhere";

const companyOf = (post: CompanyCollaboration | null) =>
  post?.company_name ?? "The company";

function CompanyLogo({
  post,
  className,
}: {
  post: CompanyCollaboration;
  className: string;
}) {
  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-brand-blue/10 text-brand-blue",
        className,
      )}
    >
      <RemoteImage
        src={post.company_logo}
        alt=""
        fill
        sizes="40px"
        className="object-contain"
        fallback={<BriefcaseBusiness className="size-4" aria-hidden="true" />}
      />
    </span>
  );
}

function EventLink({ post }: { post: CompanyCollaboration }) {
  if (!post.event_id) return null;
  return (
    <Link
      href={`/dashboard/events/${post.event_id}`}
      className="text-xs font-semibold text-brand-blue hover:underline"
    >
      View event
    </Link>
  );
}

function PostsSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-2" aria-busy="true">
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-44 w-full rounded-2xl" />
      ))}
    </div>
  );
}

/**
 * Campus and IG leads: answer companies' collaboration invites, and claim
 * open posts for a campus or IG they lead.
 */
export function IncomingCollaborationsClient() {
  const [invitePage, setInvitePage] = useState(1);
  const [invitesPerPage, setInvitesPerPage] = useState(PAGE_SIZES[0]);
  const [openPage, setOpenPage] = useState(1);
  const [openPerPage, setOpenPerPage] = useState(PAGE_SIZES[0]);

  const incoming = useIncomingCollaborations();
  const discover = useDiscoverCollaborations({
    page: openPage,
    perPage: openPerPage,
  });
  const respond = useRespondCollaboration();
  const { targets, isLoading: targetsLoading } = useLeadTargets();

  const [accepting, setAccepting] = useState<CompanyCollaboration | null>(null);
  const [declining, setDeclining] = useState<CompanyCollaboration | null>(null);
  const [reason, setReason] = useState("");
  const [claiming, setClaiming] = useState<CompanyCollaboration | null>(null);
  const [targetKey, setTargetKey] = useState("");

  const invites = incoming.data ?? [];
  const openPosts = discover.data?.data ?? [];
  const openCount = discover.data?.pagination.count ?? 0;
  const canClaim = targetsLoading || targets.length > 0;

  const invitePages = Math.max(1, Math.ceil(invites.length / invitesPerPage));
  // Answering the last invite on a page would otherwise leave it empty.
  const currentInvitePage = Math.min(invitePage, invitePages);
  const shownInvites = invites.slice(
    (currentInvitePage - 1) * invitesPerPage,
    currentInvitePage * invitesPerPage,
  );

  const targetName = (post: CompanyCollaboration | null) =>
    targets.find(
      (t) => t.type === post?.target_type && t.orgId === post.target_org_id,
    )?.label ??
    (post?.target_type ? COLLAB_TARGET_LABELS[post.target_type] : null);

  const openClaim = (post: CompanyCollaboration) => {
    setClaiming(post);
    setTargetKey(targets[0] ? `${targets[0].type}:${targets[0].orgId}` : "");
  };
  const chosenTarget = targets.find(
    (t) => `${t.type}:${t.orgId}` === targetKey,
  );

  const invitations = incoming.isLoading ? (
    <PostsSkeleton />
  ) : incoming.error && !incoming.data ? (
    <QueryErrorState
      title="Couldn't load your invitations"
      error={incoming.error}
      onRetry={() => incoming.refetch()}
    />
  ) : invites.length === 0 ? (
    <StateDisplay
      variant="no-notifications"
      title="No invitations waiting for you"
      description={
        canClaim
          ? "Companies can invite you directly. You can also claim one from Open posts."
          : "Companies can invite you directly."
      }
    />
  ) : (
    <div className="space-y-4">
      <ul className="grid gap-4 lg:grid-cols-2">
        {shownInvites.map((post) => {
          const target = targetName(post);
          return (
            <li
              key={post.id}
              className="flex min-w-0 flex-col gap-2 rounded-2xl border border-border bg-card p-4"
            >
              <div className="flex items-center gap-3">
                <CompanyLogo post={post} className="size-8" />
                <h3 className="min-w-0 font-display text-lg font-bold text-foreground wrap-anywhere">
                  {post.title}
                </h3>
              </div>
              <p className="text-xs text-muted-foreground">
                {companyOf(post)} · {formatShortDate(post.created_at)}
              </p>
              {post.description && (
                <p className={DESCRIPTION}>{post.description}</p>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="secondary"
                  className="bg-brand-blue/10 text-brand-blue"
                >
                  {COLLAB_TYPE_LABELS[post.collab_type]}
                </Badge>
                <Badge variant="warning">Awaiting you</Badge>
                {target && <Badge variant="outline">For {target}</Badge>}
                <EventLink post={post} />
              </div>
              <div className="mt-auto flex gap-3 pt-2">
                <Button
                  variant="outline"
                  aria-label={`Decline ${post.title}`}
                  onClick={() => {
                    setReason("");
                    setDeclining(post);
                  }}
                >
                  Decline
                </Button>
                <Button
                  aria-label={`Accept ${post.title}`}
                  onClick={() => setAccepting(post)}
                >
                  Accept
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      <Pagination
        currentPage={currentInvitePage}
        totalPages={invitePages}
        onPageChange={setInvitePage}
        perPage={invitesPerPage}
        perPageOptions={PAGE_SIZES}
        onPerPageChange={(size) => {
          setInvitesPerPage(size);
          setInvitePage(1);
        }}
        totalCount={invites.length}
      />
    </div>
  );

  const openPostsSection = canClaim && (
    <section aria-labelledby="open-heading" className="space-y-4">
      <div>
        <h2 id="open-heading" className="font-display text-xl font-bold">
          Open posts
        </h2>
        <p className="text-sm text-muted-foreground">
          Any campus or interest group can take these up
        </p>
      </div>
      {targetsLoading || discover.isLoading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : discover.error && !discover.data ? (
        <QueryErrorState
          title="Couldn't load open posts"
          error={discover.error}
          onRetry={() => discover.refetch()}
        />
      ) : openPosts.length === 0 ? (
        <StateDisplay
          variant="no-opportunities"
          title="No open posts right now"
          description="New posts from companies show up here."
        />
      ) : (
        <>
          <ul className="divide-y divide-border rounded-2xl border border-border bg-card px-4">
            {openPosts.map((post) => (
              <li
                key={post.id}
                className="flex flex-wrap items-center gap-3 py-3"
              >
                <CompanyLogo post={post} className="size-10 self-start" />
                <div className="min-w-0 flex-1 basis-48">
                  <h3 className="text-sm font-semibold text-foreground wrap-anywhere">
                    {post.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {companyOf(post)} · {formatShortDate(post.created_at)} ·{" "}
                    {COLLAB_TYPE_LABELS[post.collab_type]}
                  </p>
                  {post.description && (
                    <p className={cn(DESCRIPTION, "mt-1")}>
                      {post.description}
                    </p>
                  )}
                  <EventLink post={post} />
                </div>
                <Button
                  className="max-sm:ml-13"
                  aria-label={`Claim ${post.title}`}
                  onClick={() => openClaim(post)}
                >
                  Claim
                </Button>
              </li>
            ))}
          </ul>
          <Pagination
            currentPage={openPage}
            totalPages={discover.data?.pagination.totalPages ?? 1}
            onPageChange={setOpenPage}
            perPage={openPerPage}
            perPageOptions={PAGE_SIZES}
            onPerPageChange={(size) => {
              setOpenPerPage(size);
              setOpenPage(1);
            }}
            totalCount={openCount}
          />
        </>
      )}
    </section>
  );

  return (
    <div className="space-y-4">
      <PageBanner
        title={
          <>
            Collaboration <span className="text-brand-blue">invites</span>
          </>
        }
        description="Companies invite your campus or interest group to co-host events, sponsor activities and share mentors."
        illustration="/images/illustrations/team-goals.svg"
      />

      <Tabs defaultValue="invitations" className="gap-4">
        <TabsList>
          <TabsTrigger value="invitations">
            Invitations
            {invites.length > 0 && ` (${invites.length.toLocaleString()})`}
          </TabsTrigger>
          {canClaim && (
            <TabsTrigger value="open">
              Open posts
              {openCount > 0 && ` (${openCount.toLocaleString()})`}
            </TabsTrigger>
          )}
        </TabsList>
        <TabsContent value="invitations" className="space-y-4">
          {invitations}
          <p className="text-sm text-foreground">
            Declined invites keep your <strong>Reason</strong> so the company
            can read it.
          </p>
        </TabsContent>
        <TabsContent value="open">{openPostsSection}</TabsContent>
      </Tabs>

      <ConfirmDialog
        open={accepting !== null}
        onOpenChange={(open) => !open && setAccepting(null)}
        variant="success"
        title="Accept this invitation?"
        description={`You're accepting “${accepting?.title ?? ""}” for ${targetName(accepting) ?? "your group"}. ${companyOf(accepting)} will be told right away.`}
        confirmLabel="Accept"
        isPending={respond.isPending}
        onConfirm={() => {
          if (!accepting) return;
          respond.mutate(
            { id: accepting.id, body: { accept: true } },
            { onSuccess: () => setAccepting(null) },
          );
        }}
      />

      {/* Decline: optional reason the company will see */}
      <Dialog
        open={declining !== null}
        onOpenChange={(open) => !open && setDeclining(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Decline this invitation?</DialogTitle>
            <DialogDescription>
              {companyOf(declining)} will see your reason, if you give one.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="decline-reason">
              Note to {declining?.company_name ?? "the company"} (optional)
            </Label>
            <Textarea
              id="decline-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeclining(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={respond.isPending}
              onClick={() => {
                if (!declining) return;
                const trimmed = reason.trim();
                respond.mutate(
                  {
                    id: declining.id,
                    body: trimmed
                      ? { accept: false, rejection_reason: trimmed }
                      : { accept: false },
                  },
                  { onSuccess: () => setDeclining(null) },
                );
              }}
            >
              Decline
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Claim an open post for one of the user's campuses/IGs */}
      <Dialog
        open={claiming !== null}
        onOpenChange={(open) => !open && setClaiming(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Claim this collaboration</DialogTitle>
            <DialogDescription>
              Choose who takes up &ldquo;{claiming?.title}&rdquo;.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="claim-target">Claim for</Label>
            <Select value={targetKey} onValueChange={setTargetKey}>
              <SelectTrigger id="claim-target" className="w-full">
                <SelectValue placeholder="Choose a campus or group" />
              </SelectTrigger>
              <SelectContent>
                {targets.map((t) => (
                  <SelectItem
                    key={`${t.type}:${t.orgId}`}
                    value={`${t.type}:${t.orgId}`}
                  >
                    {t.label} ({COLLAB_TARGET_LABELS[t.type]})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <p className="text-sm text-foreground">
            {companyOf(claiming)} will be told that{" "}
            {chosenTarget?.label ?? "your group"} wants to take part.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setClaiming(null)}>
              Cancel
            </Button>
            <Button
              disabled={!chosenTarget || respond.isPending}
              onClick={() => {
                if (!claiming || !chosenTarget) return;
                respond.mutate(
                  {
                    id: claiming.id,
                    body: {
                      accept: true,
                      target_type: chosenTarget.type,
                      target_org_id: chosenTarget.orgId,
                    },
                  },
                  {
                    onSuccess: () => {
                      setClaiming(null);
                      // The last page may be gone now.
                      setOpenPage(1);
                    },
                  },
                );
              }}
            >
              Claim post
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
