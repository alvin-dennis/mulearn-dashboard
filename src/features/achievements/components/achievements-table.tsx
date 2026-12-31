"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import * as React from "react";

import ReusableTable from "@/components/dashboard/table/Table";
import TableTop from "@/components/dashboard/table/TableTop";
import THead from "@/components/dashboard/table/Thead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageHeader } from "@/components/ui/page-header";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatShortDate } from "@/lib/datetime";
import { useDeleteAchievement } from "../hooks/use-achievement-mutations";
import { useAchievements } from "../hooks/use-achievements";
import type { Achievement } from "../schemas";
import { AchievementFormDialog } from "./achievement-form-dialog";
import { AchievementIcon } from "./achievement-icon";

const COLUMN_ORDER = [
  { column: "icon", Label: "", isSortable: false, width: "w-12" },
  { column: "name", Label: "Name", isSortable: true },
  { column: "level_based", Label: "Level Based", isSortable: false },
  { column: "has_vc", Label: "Has VC", isSortable: false },
  { column: "created_at", Label: "Created On", isSortable: true },
];

export function AchievementsTable() {
  const {
    data: achievements = [],
    isLoading,
    error,
    refetch,
  } = useAchievements();
  const deleteMutation = useDeleteAchievement();

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<Achievement | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Achievement | null>(
    null,
  );
  const [search, setSearch] = React.useState("");

  const openCreate = () => {
    setEditTarget(null);
    setDialogOpen(true);
  };

  const openEdit = (achievement: Achievement) => {
    setEditTarget(achievement);
    setDialogOpen(true);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  const [sortConfig, setSortConfig] = React.useState<{
    key: string;
    direction: "asc" | "desc";
  } | null>(null);

  const handleSort = (column: string) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig?.key === column && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key: column, direction });
  };

  const filteredAndSorted = React.useMemo(() => {
    let result = achievements.filter((row) =>
      row.name.toLowerCase().includes(search.toLowerCase()),
    );

    if (sortConfig) {
      result = [...result].sort((a, b) => {
        const aVal = a[sortConfig.key as keyof Achievement];
        const bVal = b[sortConfig.key as keyof Achievement];
        if (aVal === bVal) return 0;
        if (aVal === null || aVal === undefined) return 1;
        if (bVal === null || bVal === undefined) return -1;

        if (sortConfig.key === "created_at") {
          const aTime = new Date(aVal as string).getTime();
          const bTime = new Date(bVal as string).getTime();
          return sortConfig.direction === "asc" ? aTime - bTime : bTime - aTime;
        }

        const aStr = String(aVal).toLowerCase();
        const bStr = String(bVal).toLowerCase();
        if (aStr < bStr) return sortConfig.direction === "asc" ? -1 : 1;
        if (aStr > bStr) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }
    return result;
  }, [achievements, search, sortConfig]);

  const customCellRender = (column: string, row: Record<string, unknown>) => {
    if (column === "icon") {
      // Prefer icon_url (fully-resolved URL) over icon (relative path)
      const imageUrl = (row.icon_url as string) || (row.icon as string);
      return (
        <AchievementIcon
          imageUrl={imageUrl}
          name={row.name as string}
          size={36}
        />
      );
    }
    if (column === "name") {
      return (
        <span className="font-medium text-foreground">
          {row.name as string}
        </span>
      );
    }
    if (column === "level_based") {
      const isLevelBased = row.level_based ?? !!row.level_id;
      return isLevelBased ? (
        <Badge variant="secondary">Yes</Badge>
      ) : (
        <Badge variant="outline">No</Badge>
      );
    }
    if (column === "has_vc") {
      return row.has_vc ? (
        <Badge variant="secondary">Yes</Badge>
      ) : (
        <Badge variant="outline">No</Badge>
      );
    }
    if (column === "created_at") {
      return (
        <span className="text-sm text-muted-foreground">
          {formatShortDate(row.created_at as string | null | undefined)}
        </span>
      );
    }
    return null;
  };

  const customActionRender = (row: Record<string, unknown>) => (
    <TooltipProvider>
      <div className="flex items-center justify-end gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="plain"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => openEdit(row as Achievement)}
              data-testid={`edit-achievement-${row.id}`}
            >
              <Pencil className="h-4 w-4" />
              <span className="sr-only">Edit {String(row.name)}</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Edit</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="plain-destructive"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => setDeleteTarget(row as Achievement)}
              data-testid={`delete-achievement-${row.id}`}
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Delete {String(row.name)}</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Delete</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );

  return (
    <div className="space-y-4" data-testid="achievements-table">
      <PageHeader
        title="Achievements"
        description="Create, edit and delete achievements."
      />

      <TableTop
        onSearchText={setSearch}
        searchPlaceholder="Search achievements"
        action={
          <Button onClick={openCreate} data-testid="create-achievement-btn">
            <Plus className="size-4" />
            Create achievement
          </Button>
        }
      />

      <ReusableTable
        // biome-ignore lint/suspicious/noExplicitAny: third-party types
        rows={filteredAndSorted as any}
        isLoading={isLoading}
        error={error}
        onRetry={() => refetch()}
        emptyMessage={
          search
            ? "No achievements match your search."
            : "No achievements created yet."
        }
        page={1}
        perPage={filteredAndSorted.length || 10}
        columnOrder={COLUMN_ORDER}
        id={["id"]}
        customCellRender={customCellRender}
        customActionRender={customActionRender}
      >
        <THead
          columnOrder={COLUMN_ORDER}
          onIconClick={handleSort}
          action
          sort={
            sortConfig
              ? `${sortConfig.direction === "desc" ? "-" : ""}${sortConfig.key}`
              : undefined
          }
        />
        <div />
        <div />
      </ReusableTable>

      <AchievementFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        mode={editTarget ? "edit" : "create"}
        achievement={editTarget}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name ?? "achievement"}?`}
        description="It will be removed from the achievements list for good. This can't be undone."
        onConfirm={handleDelete}
        isPending={deleteMutation.isPending}
        variant="destructive"
      />
    </div>
  );
}
