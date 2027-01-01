"use client";

/**
 * Manage Problem Statement Detail View
 *
 * 📍 src/features/problem-statements/components/manage-problem-statement-detail-view.tsx
 *
 * /dashboard/manage-problem-statements/[id], for company owners and admins:
 * the title and its actions, four numbers, then the description, with the
 * participants in a second tab.
 */

import { ExternalLink, MoreHorizontal, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  isNotFoundError,
  QueryErrorState,
} from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatPanel } from "@/components/ui/stat-panel";
import { StateDisplay } from "@/components/ui/state-display";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUserInfo } from "@/features/auth";
import { ROLES } from "@/lib/auth/roles";
import { chipColor } from "@/lib/chip-colors";
import {
  useAdminDeleteStatement,
  useAdminPublishStatement,
  useAdminStatementDetail,
  useAdminUnpublishStatement,
  useCompanyStatementDetail,
  useDeleteCompanyStatement,
  usePublishCompanyStatement,
  useUnpublishCompanyStatement,
} from "../hooks";
import {
  formatDate,
  formatDateTime,
  formatDeadline,
  pluralize,
} from "../lib/format";
import { ParticipantsTable } from "./participants-table";
import { ProblemStatementAboutSection } from "./problem-statement-about-section";
import { ProblemStatementCompany } from "./problem-statement-company";
import { ProblemStatementFormDialog } from "./problem-statement-form-dialog";
import { ProblemStatementOnBehalfOf } from "./problem-statement-on-behalf-of";
import {
  ProblemStatementAvailabilityBadge,
  ProblemStatementStatusBadge,
} from "./problem-statement-status-badge";

const LIST_HREF = "/dashboard/manage-problem-statements";

interface ManageProblemStatementDetailViewProps {
  statementId: string;
}

export function ManageProblemStatementDetailView({
  statementId,
}: ManageProblemStatementDetailViewProps) {
  const router = useRouter();
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [showUnpublishDialog, setShowUnpublishDialog] = useState(false);

  const { data: userInfo, isLoading: isUserLoading } = useUserInfo();
  const userRoles = (userInfo?.roles as string[]) ?? [];
  const isAdmin = userRoles.includes(ROLES.ADMIN);
  const isCompany = userRoles.includes(ROLES.COMPANY);

  const companyDetailQuery = useCompanyStatementDetail(statementId, {
    enabled: Boolean(userInfo && !isAdmin && isCompany),
  });
  const adminDetailQuery = useAdminStatementDetail(statementId, {
    enabled: Boolean(userInfo && isAdmin),
  });
  const detailQuery = isAdmin ? adminDetailQuery : companyDetailQuery;
  const { data: statement, isLoading: isDetailLoading, isError } = detailQuery;

  const publishCompanyMutation = usePublishCompanyStatement();
  const publishAdminMutation = useAdminPublishStatement();
  const publishMutation = isAdmin
    ? publishAdminMutation
    : publishCompanyMutation;
  const unpublishCompanyMutation = useUnpublishCompanyStatement();
  const unpublishAdminMutation = useAdminUnpublishStatement();
  const unpublishMutation = isAdmin
    ? unpublishAdminMutation
    : unpublishCompanyMutation;
  const deleteCompanyMutation = useDeleteCompanyStatement();
  const deleteAdminMutation = useAdminDeleteStatement();
  const deleteMutation = isAdmin ? deleteAdminMutation : deleteCompanyMutation;

  const handlePublish = async () => {
    if (!statement) return;
    try {
      await publishMutation.mutateAsync(statement.id);
      toast.success("Published. Learners can now see this problem statement.");
      setShowPublishDialog(false);
    } catch {
      // error toast is owned by the mutation hook
    }
  };

  const handleUnpublish = async () => {
    if (!statement) return;
    try {
      await unpublishMutation.mutateAsync(statement.id);
      toast.success("Unpublished. It's now hidden from learners.");
      setShowUnpublishDialog(false);
    } catch {
      // error toast is owned by the mutation hook
    }
  };

  const handleDelete = async () => {
    if (!statement) return;
    try {
      await deleteMutation.mutateAsync(statement.id);
      router.push(LIST_HREF);
    } catch {
      // error toast is owned by the mutation hook
    }
  };

  if (isUserLoading || isDetailLoading) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-5 w-48" />
        <div className="space-y-3">
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="h-6 w-64 rounded-full" />
        </div>
        <Skeleton className="h-32 rounded-3xl" />
        <Skeleton className="h-11 w-64 rounded-full" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  if (isError && !isNotFoundError(detailQuery.error)) {
    return (
      <QueryErrorState
        title="We couldn't load this problem statement"
        error={detailQuery.error}
        onRetry={() => detailQuery.refetch()}
      />
    );
  }

  if (!statement) {
    return (
      <StateDisplay
        variant="not-found"
        title="Problem statement not found"
        description="It may have been deleted, or you don't have access to manage it."
        action={
          <Button asChild variant="outline">
            <Link href={LIST_HREF}>Problem Statements</Link>
          </Button>
        }
      />
    );
  }

  const isPublished = statement.status === "Published";
  const trying = statement.interaction_counts?.Trying ?? 0;
  const submitted = statement.interaction_counts?.Submitted ?? 0;
  const participants = trying + submitted;

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <BackLink href={LIST_HREF}>Problem Statements</BackLink>
        <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-3">
            <h1 className="text-2xl font-bold leading-tight text-foreground wrap-anywhere md:text-3xl">
              {statement.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <ProblemStatementCompany
                company={statement.company}
                nameClassName="text-sm"
              />
              <ProblemStatementStatusBadge status={statement.status} />
              {isPublished && (
                <ProblemStatementAvailabilityBadge isOpen={statement.is_open} />
              )}
              <Badge
                variant="secondary"
                className={chipColor(statement.category)}
              >
                {statement.category}
              </Badge>
            </div>
            {isAdmin && (
              <ProblemStatementOnBehalfOf
                user={statement.on_behalf_of}
                className="text-sm"
              />
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {isPublished && (
              <Button asChild variant="outline">
                <Link
                  href={`/dashboard/problem-statements/${statement.id}`}
                  target="_blank"
                >
                  View Public Page
                  <ExternalLink aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </Link>
              </Button>
            )}
            <Button variant="outline" onClick={() => setShowEditDialog(true)}>
              Edit
            </Button>
            {isPublished ? (
              <Button
                variant="outline"
                onClick={() => setShowUnpublishDialog(true)}
              >
                Unpublish
              </Button>
            ) : (
              <Button onClick={() => setShowPublishDialog(true)}>
                Publish
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="More actions">
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => setShowDeleteDialog(true)}
                >
                  <Trash2 />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
      </div>

      <StatPanel
        label="At a glance"
        stats={[
          {
            label: "Trying",
            value: trying.toLocaleString(),
            detail: "Working on it now",
          },
          {
            label: "Submitted",
            value: submitted.toLocaleString(),
            detail: `Of ${pluralize(participants, "participant")}`,
          },
          {
            label: "Deadline",
            value: formatDeadline(statement.deadline),
            detail: statement.deadline
              ? formatDateTime(statement.deadline)
              : "Open until you unpublish it",
          },
          {
            label: "Published",
            value: statement.published_at
              ? formatDate(statement.published_at)
              : "Not yet",
            detail: isPublished
              ? statement.is_open
                ? "Visible and open"
                : "Visible, submissions closed"
              : "Hidden from learners",
          },
        ]}
      />

      <Tabs defaultValue="description" className="gap-4">
        <TabsList>
          <TabsTrigger value="description">Description</TabsTrigger>
          <TabsTrigger value="participants">
            Participants ({participants.toLocaleString()})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="description" className="space-y-4">
          <ProblemStatementAboutSection
            description={statement.description}
            skills={statement.skills}
          />
          <p className="text-sm text-muted-foreground">
            Updated {formatDateTime(statement.updated_at)}
          </p>
        </TabsContent>
        <TabsContent value="participants">
          <ParticipantsTable
            statementId={statement.id}
            isAdmin={isAdmin}
            isPublished={isPublished}
          />
        </TabsContent>
      </Tabs>

      <ProblemStatementFormDialog
        open={showEditDialog}
        mode={isAdmin ? "admin-edit" : "company-edit"}
        statement={statement}
        onClose={() => setShowEditDialog(false)}
        onSuccess={() => setShowEditDialog(false)}
      />

      <ConfirmDialog
        open={showPublishDialog}
        onOpenChange={setShowPublishDialog}
        title={`Publish "${statement.title}"?`}
        description="Learners will be able to see it and start working on it. You can unpublish it later."
        variant="success"
        confirmLabel="Publish"
        onConfirm={handlePublish}
        isPending={publishMutation.isPending}
      />

      <ConfirmDialog
        open={showUnpublishDialog}
        onOpenChange={setShowUnpublishDialog}
        title={`Unpublish "${statement.title}"?`}
        description={`It will be hidden from learners. ${
          participants > 0
            ? `The ${pluralize(participants, "participant")} and ${pluralize(submitted, "submission")} are kept.`
            : "Existing participants and submissions are kept."
        }`}
        variant="warning"
        confirmLabel="Unpublish"
        onConfirm={handleUnpublish}
        isPending={unpublishMutation.isPending}
      />

      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title={`Delete "${statement.title}"?`}
        description="This permanently deletes it along with every participant and submission. This can't be undone."
        variant="destructive"
        confirmLabel="Delete"
        onConfirm={handleDelete}
        isPending={deleteMutation.isPending}
      />
    </div>
  );
}
