"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { CardPager, useCardPages } from "@/features/shared";
import { useImpactProjectMutations } from "../../hooks/use-impact-project-mutations";
import { useImpactProjects } from "../../hooks/use-impact-projects";
import type { ImpactProject } from "../../schemas";
import { ImpactProjectCard } from "./impact-project-card";
import { ImpactProjectFormDialog } from "./impact-project-form-dialog";
import { ImpactProjectViewDialog } from "./impact-project-view-dialog";

interface ImpactProjectsSectionProps {
  igId: string;
  canManage?: boolean;
}

export function ImpactProjectsSection({
  igId,
  canManage = false,
}: ImpactProjectsSectionProps) {
  const {
    data: projects,
    isLoading,
    isError,
    error,
    refetch,
  } = useImpactProjects(igId);
  const { visible, pager } = useCardPages(projects ?? [], 5);
  const { deleteImpactProject, isDeleting } = useImpactProjectMutations(igId);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ImpactProject | null>(null);
  const [viewing, setViewing] = useState<ImpactProject | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ImpactProject | null>(
    null,
  );

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (project: ImpactProject) => {
    setEditing(project);
    setDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteImpactProject(pendingDelete.id);
      setPendingDelete(null);
    } catch {
      // error surfaced via mutation onError toast
    }
  };

  return (
    <div className="space-y-4">
      {canManage && (
        <Button type="button" size="sm" onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          Add project
        </Button>
      )}

      {isLoading ? (
        <div className="space-y-3" aria-busy="true">
          {["a", "b", "c", "d"].map((key) => (
            <Skeleton key={key} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <QueryErrorState
          title="Couldn't load impact projects"
          error={error}
          onRetry={() => refetch()}
        />
      ) : projects && projects.length > 0 ? (
        <div className="space-y-3">
          {visible.map((project) => (
            <ImpactProjectCard
              key={project.id}
              project={project}
              onView={() => setViewing(project)}
            />
          ))}
          <CardPager {...pager} label="projects" />
        </div>
      ) : (
        <StateDisplay
          variant="no-results"
          size="sm"
          title="No impact projects yet"
          description={
            canManage
              ? "Showcase what this community has built."
              : "Check back soon to see what this community has built."
          }
        />
      )}

      <ImpactProjectViewDialog
        project={viewing}
        canManage={canManage}
        onClose={() => setViewing(null)}
        onEdit={(project) => {
          setViewing(null);
          openEdit(project);
        }}
        onDelete={(project) => {
          setViewing(null);
          setPendingDelete(project);
        }}
      />

      {canManage && (
        <ImpactProjectFormDialog
          igId={igId}
          isOpen={dialogOpen}
          onClose={() => setDialogOpen(false)}
          project={editing}
        />
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title={`Delete ${pendingDelete?.title ?? "this project"}?`}
        description="The project will be removed from this interest group for good. This can't be undone."
        variant="destructive"
        confirmLabel="Delete"
        isPending={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
