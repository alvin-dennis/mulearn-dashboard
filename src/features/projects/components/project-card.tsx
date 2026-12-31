"use client";
import {
  ArrowUp,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RemoteImage } from "@/components/ui/remote-image";
import { formatShortDate } from "@/lib/datetime";
import { resolveMediaUrl } from "@/lib/utils";
import { useDeleteVote, useVoteProject } from "../hooks";
import type { Project } from "../schemas";

interface ProjectCardProps {
  project: Project;
  canEdit: boolean;
  currentUserId?: string | null;
  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function stripMarkdown(md: string | null | undefined): string {
  if (!md) return "";
  return md
    .replace(/<[^>]*>/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/~~(.*?)~~/g, "$1")
    .replace(/`{1,3}[^`]*`{1,3}/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/^\s*>\s+/gm, "")
    .replace(/---+/g, "")
    .replace(/\n{2,}/g, " ")
    .replace(/\n/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function ProjectCard({
  project,
  canEdit,
  currentUserId,
  onOpen,
  onEdit,
  onDelete,
}: ProjectCardProps) {
  // Defensive against partial payloads: the API client validates leniently
  // (returns the raw response on a schema mismatch), so Zod array/string
  // defaults aren't guaranteed at runtime.
  const votes = project.votes ?? [];
  const comments = project.comments ?? [];
  const screenshot = project.images?.[0]?.image;
  const title = project.title?.trim() || "Untitled project";
  const creator = project.created_by?.trim() || "Unknown";

  const upvotes = votes.filter((v) => v.vote === "upvote").length;
  const plainDescription = stripMarkdown(project.description);

  const userVote = currentUserId
    ? votes.find((v) => v.user_id === currentUserId && v.vote === "upvote")
    : undefined;
  const hasUpvoted = !!userVote;

  const vote = useVoteProject(project.id);
  const removeVote = useDeleteVote(project.id);
  const isPendingVote = vote.isPending || removeVote.isPending;

  const handleUpvote = () => {
    if (isPendingVote) return;
    if (userVote) {
      removeVote.mutate(userVote.id);
    } else {
      vote.mutate("upvote");
    }
  };

  const logo = (
    <RemoteImage
      src={resolveMediaUrl(project.logo)}
      alt=""
      width={72}
      height={72}
      className="size-18 rounded-2xl object-cover"
      fallback={
        <span
          aria-hidden="true"
          className="flex size-18 items-center justify-center rounded-2xl bg-card text-2xl font-bold text-brand-blue"
        >
          {title.charAt(0).toUpperCase()}
        </span>
      }
    />
  );

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors focus-within:border-brand-blue hover:border-brand-blue/50">
      <div className="relative flex aspect-video items-center justify-center bg-brand-blue/10">
        {screenshot ? (
          <RemoteImage
            src={resolveMediaUrl(screenshot)}
            alt=""
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
            fallback={logo}
          />
        ) : (
          logo
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="min-w-0 text-base font-semibold leading-snug text-foreground wrap-anywhere">
            <button
              type="button"
              onClick={onOpen}
              className="text-left outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring"
            >
              {title}
            </button>
          </h2>
          {canEdit && (
            <div className="relative z-10 -mt-1.5 -mr-1.5 shrink-0">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="icon-sm"
                    variant="plain"
                    aria-label={`Options for ${title}`}
                  >
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={onEdit}>
                    <Pencil />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onClick={onDelete}>
                    <Trash2 />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>

        <p className="mt-1 text-xs text-muted-foreground">
          {project.created_by_muid ? (
            <Link
              href={`/profile/${project.created_by_muid}`}
              prefetch={false}
              className="relative z-10 underline-offset-2 hover:text-foreground hover:underline"
            >
              {creator}
            </Link>
          ) : (
            creator
          )}
          {project.created_at && ` · ${formatShortDate(project.created_at)}`}
        </p>

        {project.status && project.status !== "published" && (
          <Badge variant="secondary" className="mt-2 capitalize">
            {project.status}
          </Badge>
        )}

        <p className="mt-2 mb-4 line-clamp-3 text-sm text-muted-foreground">
          {plainDescription || "No description yet."}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <div className="relative z-10">
            <Button
              size="sm"
              variant={hasUpvoted ? "default" : "outline"}
              onClick={handleUpvote}
              disabled={!currentUserId || isPendingVote}
              aria-pressed={hasUpvoted}
              aria-label={`Upvote ${title}, ${upvotes} ${upvotes === 1 ? "vote" : "votes"}`}
              className="tabular-nums"
            >
              <ArrowUp />
              {upvotes} {upvotes === 1 ? "vote" : "votes"}
            </Button>
          </div>
          <span className="flex items-center gap-1.5 tabular-nums">
            <MessageCircle className="size-4" aria-hidden="true" />
            {comments.length} {comments.length === 1 ? "comment" : "comments"}
          </span>
        </div>
      </div>
    </article>
  );
}
