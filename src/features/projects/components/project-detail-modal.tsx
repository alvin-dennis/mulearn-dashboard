"use client";
import {
  Calendar,
  ChevronUp,
  ExternalLink,
  MessageCircle,
  Pencil,
  Send,
  Trash2,
  User,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MarkdownRenderer } from "@/components/ui/markdown-renderer";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { RemoteImage } from "@/components/ui/remote-image";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { formatShortDate } from "@/lib/datetime";
import { cn, resolveMediaUrl } from "@/lib/utils";
import {
  useCommentOnProject,
  useDeleteComment,
  useDeleteVote,
  useProject,
  useVoteProject,
} from "../hooks";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  currentUserId: string | null;
  canEdit?: boolean;
  onEdit?: () => void;
  creatorMuid?: string | null;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatShortDate(dateStr);
}

/** The dialog's body while the project loads: screenshots, text, side cards. */
function ProjectBodySkeleton() {
  return (
    <div
      aria-busy="true"
      className="flex flex-col gap-8 px-6 py-6 md:px-8 md:py-8 lg:flex-row"
    >
      <div className="min-w-0 flex-1 space-y-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Skeleton className="aspect-video rounded-xl" />
          <Skeleton className="hidden aspect-video rounded-xl sm:block" />
        </div>
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-32 rounded-xl" />
      </div>
      <div className="w-full shrink-0 space-y-6 lg:w-[300px] xl:w-[340px]">
        <Skeleton className="h-14 rounded-xl" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <Skeleton className="h-28 rounded-xl" />
      </div>
    </div>
  );
}

export function ProjectDetailModal({
  open,
  onOpenChange,
  projectId,
  currentUserId,
  canEdit = false,
  onEdit,
  creatorMuid: creatorMuidProp,
}: Props) {
  const {
    data: project,
    isLoading,
    error,
    refetch,
  } = useProject(open ? projectId : "");
  const creatorMuid = creatorMuidProp ?? project?.created_by_muid;
  const vote = useVoteProject(projectId);
  const deleteVote = useDeleteVote(projectId);
  const comment = useCommentOnProject(projectId);
  const deleteComment = useDeleteComment(projectId);
  const [text, setText] = useState("");

  if (!open) return null;

  const userVote = project?.votes.find((v) => v.user_id === currentUserId);
  const upvoteCount =
    project?.votes.filter((v) => v.vote === "upvote").length ?? 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex w-[min(92vw,1400px)] max-w-none sm:max-w-none flex-col gap-0 overflow-hidden rounded-2xl border p-0 bg-background">
        {/* ── Sticky Header ─────────────────────────────────────── */}
        <DialogHeader className="shrink-0 border-b bg-background px-6 py-4 md:px-8">
          <div className="flex items-center gap-4">
            {/* Logo */}
            {project ? (
              <RemoteImage
                src={resolveMediaUrl(project.logo)}
                alt=""
                width={56}
                height={56}
                className="h-14 w-14 shrink-0 rounded-xl border object-cover"
                fallback={
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-2xl font-bold text-brand-blue">
                    {project.title.charAt(0).toUpperCase()}
                  </div>
                }
              />
            ) : (
              <Skeleton className="size-14 shrink-0 rounded-xl" />
            )}

            {/* Title + meta */}
            <div className="flex-1 min-w-0">
              <DialogTitle
                className={cn(
                  "line-clamp-2 text-xl leading-tight font-bold tracking-tight text-foreground wrap-anywhere",
                  !project && "sr-only",
                )}
              >
                {project?.title ?? "Project details"}
              </DialogTitle>
              {isLoading && (
                <div className="space-y-2">
                  <Skeleton className="h-6 w-2/3 rounded-full" />
                  <Skeleton className="h-4 w-1/3 rounded-full" />
                </div>
              )}
              {project && (
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                  {project.status !== "published" && (
                    <Badge
                      variant="secondary"
                      className="capitalize px-2 py-0.5 text-xs"
                    >
                      {project.status}
                    </Badge>
                  )}
                  <span className="flex items-center gap-1.5 font-medium">
                    <User className="h-3.5 w-3.5" />
                    {creatorMuid ? (
                      <a
                        href={`/profile/${creatorMuid}`}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="hover:text-primary hover:underline"
                      >
                        {project.created_by}
                      </a>
                    ) : (
                      project.created_by
                    )}
                  </span>
                  <span className="hidden sm:flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatShortDate(project.created_at)}
                  </span>
                </div>
              )}
            </div>

            {/* Right: Edit (creator only) + Upvote */}
            <div className="flex items-center gap-2.5 shrink-0 mr-6">
              {canEdit && onEdit && (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-9 gap-1.5 text-sm font-semibold hidden sm:flex"
                  onClick={() => {
                    onOpenChange(false);
                    onEdit();
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
              )}
              <Button
                variant={userVote?.vote === "upvote" ? "default" : "outline"}
                size="sm"
                className="h-10 px-4 text-sm font-semibold"
                disabled={!currentUserId}
                aria-pressed={userVote?.vote === "upvote"}
                onClick={() => {
                  if (userVote?.vote === "upvote") {
                    deleteVote.mutate(userVote.id);
                  } else {
                    vote.mutate("upvote");
                  }
                }}
              >
                <ChevronUp className="h-4 w-4 stroke-[2.5] shrink-0" />
                <span>Upvote</span>
                {upvoteCount > 0 && (
                  <span className="ml-0.5 opacity-60 font-normal text-sm">
                    {upvoteCount}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </DialogHeader>

        {/* ── Scrollable body ──────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <ProjectBodySkeleton />
          ) : !project ? (
            <QueryErrorState
              title="Couldn't load this project"
              error={error}
              onRetry={() => refetch()}
            />
          ) : (
            <>
              {/* Two-column layout */}
              <div className="flex flex-col lg:flex-row gap-8 px-6 py-6 md:px-8 md:py-8">
                {/* ─ Left: Main content ────────────────────────── */}
                <div className="flex-1 min-w-0 space-y-10">
                  {/* Screenshots */}
                  {project.images.length > 0 && (
                    <section>
                      <h3 className="text-sm font-semibold text-foreground mb-4">
                        Screenshots
                        <span className="ml-2 font-normal text-muted-foreground/50">
                          ({project.images.length})
                        </span>
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {project.images.map((img) => (
                          <a
                            key={img.image}
                            href={resolveMediaUrl(img.image) as string}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="group relative aspect-video rounded-xl overflow-hidden border bg-muted block"
                          >
                            <RemoteImage
                              src={resolveMediaUrl(img.image)}
                              alt={`${project.title} screenshot`}
                              fill
                              sizes="(min-width: 640px) 45vw, 92vw"
                              className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                            />
                          </a>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Description */}
                  <section>
                    <h3 className="text-sm font-semibold text-foreground mb-4">
                      About
                    </h3>
                    <div className="rounded-xl border bg-card px-6 py-5">
                      <MarkdownRenderer content={project.description} />
                    </div>
                  </section>

                  {/* Discussion */}
                  <section>
                    <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-1.5">
                      <MessageCircle className="h-3.5 w-3.5" />
                      Discussion
                      <span className="font-normal text-muted-foreground/60">
                        ({project.comments.length})
                      </span>
                    </h3>

                    <div className="rounded-xl border bg-muted/20 p-5 space-y-6">
                      {/* Input */}
                      {currentUserId ? (
                        <div className="flex gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                            You
                          </div>
                          <div className="flex-1 flex flex-col gap-2">
                            <Textarea
                              rows={2}
                              value={text}
                              onChange={(e) => setText(e.target.value)}
                              aria-label="Add a comment"
                              placeholder="What do you think about this project?"
                              className="text-sm resize-none rounded-xl bg-background focus:bg-background"
                              onKeyDown={(e) => {
                                if (
                                  e.key === "Enter" &&
                                  !e.shiftKey &&
                                  text.trim()
                                ) {
                                  e.preventDefault();
                                  comment.mutate(text.trim());
                                  setText("");
                                }
                              }}
                            />
                            <div className="flex justify-end">
                              <Button
                                size="sm"
                                className="px-4 h-8 text-xs"
                                disabled={!text.trim() || comment.isPending}
                                onClick={() => {
                                  if (text.trim()) {
                                    comment.mutate(text.trim());
                                    setText("");
                                  }
                                }}
                              >
                                <Send className="h-3 w-3 mr-1.5" />
                                Post
                              </Button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-center text-sm text-muted-foreground py-2">
                          Sign in to leave a comment.
                        </p>
                      )}

                      {/* Comment list */}
                      {project.comments.length === 0 ? (
                        <p className="text-center text-sm text-muted-foreground py-4">
                          No comments yet. Be the first.
                        </p>
                      ) : (
                        <div className="space-y-5 pt-2 border-t border-border/40">
                          {project.comments.map((c) => (
                            <div key={c.id} className="flex items-start gap-3">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
                                {(c.user ?? "?").charAt(0).toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-baseline gap-2 mb-0.5">
                                  <span className="text-sm font-semibold text-foreground">
                                    {c.user ?? "Anonymous"}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    {timeAgo(c.created_at)}
                                  </span>
                                </div>
                                <p className="text-sm leading-relaxed text-foreground/85 whitespace-pre-wrap">
                                  {c.comment}
                                </p>
                              </div>
                              {currentUserId && c.user_id === currentUserId && (
                                <Button
                                  size="icon"
                                  variant="plain-destructive"
                                  aria-label="Delete your comment"
                                  className="h-7 w-7 shrink-0"
                                  onClick={() => deleteComment.mutate(c.id)}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </section>
                </div>

                {/* ─ Right sidebar ─────────────────────────────── */}
                <div className="w-full lg:w-[300px] xl:w-[340px] shrink-0 space-y-6">
                  {/* Mobile edit button */}
                  {canEdit && onEdit && (
                    <Button
                      variant="outline"
                      className="w-full h-10 gap-2 text-sm font-semibold sm:hidden"
                      onClick={() => {
                        onOpenChange(false);
                        onEdit();
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit project
                    </Button>
                  )}

                  {/* Links */}
                  {project.links.length > 0 && (
                    <section>
                      <h3 className="text-sm font-semibold text-foreground mb-3">
                        Links
                      </h3>
                      <div className="flex flex-col gap-2">
                        {project.links.map((l) => (
                          <a
                            key={l.id}
                            href={l.url}
                            target="_blank"
                            rel="noreferrer noopener"
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-3 rounded-xl border bg-card p-3 text-sm font-semibold transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary group"
                          >
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted group-hover:bg-primary/10">
                              <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary" />
                            </div>
                            <span className="truncate">{l.label}</span>
                          </a>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Built With */}
                  {project.skills.length > 0 && (
                    <section>
                      <h3 className="text-sm font-semibold text-foreground mb-3">
                        Built With
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {project.skills.map((s) => (
                          <Badge key={s.id} variant="secondary">
                            {s.name}
                          </Badge>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Makers */}
                  {(project.created_by || project.members.length > 0) && (
                    <section>
                      <h3 className="text-sm font-semibold text-foreground mb-3">
                        Makers
                      </h3>
                      <div className="rounded-xl border bg-card p-4 space-y-3">
                        {/* Creator — always first */}
                        {project.created_by && (
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-sm font-bold text-brand-blue">
                              {project.created_by.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              {creatorMuid ? (
                                <a
                                  href={`/profile/${creatorMuid}`}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-sm font-bold leading-tight truncate text-foreground hover:text-primary hover:underline underline-offset-2 block"
                                >
                                  {project.created_by}
                                </a>
                              ) : (
                                <p className="text-sm font-bold leading-tight truncate text-foreground">
                                  {project.created_by}
                                </p>
                              )}
                              <p className="text-xs text-muted-foreground truncate">
                                Creator
                              </p>
                            </div>
                          </div>
                        )}
                        {/* Team members */}
                        {project.members.map((m) => (
                          <div key={m.id} className="flex items-center gap-3">
                            <RemoteImage
                              src={
                                m.is_linked
                                  ? resolveMediaUrl(m.profile_pic)
                                  : null
                              }
                              alt={m.full_name}
                              width={36}
                              height={36}
                              className="h-9 w-9 shrink-0 rounded-full object-cover border"
                              fallback={
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-bold text-muted-foreground border">
                                  {m.full_name.charAt(0).toUpperCase()}
                                </div>
                              }
                            />
                            <div className="min-w-0">
                              {m.is_linked && m.muid ? (
                                <a
                                  href={`/profile/${m.muid}`}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-sm font-bold leading-tight truncate text-foreground hover:text-primary hover:underline underline-offset-2 block"
                                >
                                  {m.full_name}
                                </a>
                              ) : (
                                <p className="text-sm font-bold leading-tight truncate text-foreground">
                                  {m.full_name}
                                </p>
                              )}
                              <p className="text-xs text-muted-foreground truncate">
                                {m.is_linked ? m.muid : "Contributor"}
                                {m.role ? ` · ${m.role}` : ""}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
