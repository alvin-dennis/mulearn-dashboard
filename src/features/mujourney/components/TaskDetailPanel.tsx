/**
 * Task Detail Panel Component
 *
 * 📍 src/features/mujourney/components/TaskDetailPanel.tsx
 *
 * Sheet with a task's full details and the steps to earn its karma. Proof of
 * work is posted in the task's Discord channel (discord_id).
 */

import { Check, Copy, type LucideIcon, MessageSquare, Zap } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useUserInfo } from "@/features/auth";
import { chipColor } from "@/lib/chip-colors";
import { cn } from "@/lib/utils";
import type { TaskListPublic } from "../schemas";
import { describeLevel, formatKarma } from "../utils/journey-tasks";
import { decodeUnicodeEscapes, MarkdownRenderer } from "../utils/markdown";

interface TaskDetailPanelProps {
  task: TaskListPublic | null;
  isOpen: boolean;
  /** Hides the submit steps, e.g. on another member's journey. */
  readOnly?: boolean;
  onClose: () => void;
}

const DISCORD_GUILD_ID = "771670169691881483";
const DEFAULT_DISCORD_CHANNEL_ID = "782353185552465951";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium break-words">{children}</dd>
    </div>
  );
}

function Step({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  return (
    <li className="group flex gap-3">
      <div aria-hidden="true" className="flex flex-col items-center">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
          <Icon className="size-4" />
        </span>
        <span className="w-0.5 flex-1 bg-brand-blue/20 group-last:hidden" />
      </div>
      <div className="min-w-0 pb-5 group-last:pb-0">
        <p className="text-sm font-semibold">{title}</p>
        <div className="text-sm text-muted-foreground">{children}</div>
      </div>
    </li>
  );
}

export function TaskDetailPanel({
  task,
  isOpen,
  readOnly = false,
  onClose,
}: TaskDetailPanelProps) {
  const { data: user, isLoading: isUserLoading } = useUserInfo();

  if (!task) return null;

  const title = decodeUnicodeEscapes(task.title);
  const description = task.description?.trim();
  const hasDescription = !!description && description !== task.title.trim();
  const karma = formatKarma(task);
  const discordUrl = `https://discord.com/channels/${DISCORD_GUILD_ID}/${task.discord_id ?? DEFAULT_DISCORD_CHANNEL_ID}`;

  const copyHashtag = async () => {
    try {
      await navigator.clipboard.writeText(task.hashtag ?? "");
      toast.success("Hashtag copied");
    } catch {
      toast.error("Couldn't copy the hashtag");
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="gap-0 sm:max-w-lg">
        <SheetHeader className="p-6 pr-14 pb-4">
          <SheetTitle className="text-xl font-bold">{title}</SheetTitle>
          <SheetDescription className="sr-only">Task details</SheetDescription>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge variant="warning" className="gap-1">
              <Zap className="size-3" />
              {karma} karma
            </Badge>
            {(user || readOnly) && (
              <Badge variant={task.completed ? "success" : "secondary"}>
                {task.completed ? "Done" : "Not started"}
              </Badge>
            )}
            {task.type && (
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                  chipColor(task.type),
                )}
              >
                {task.type}
              </span>
            )}
          </div>
        </SheetHeader>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-6">
          <dl className="grid grid-cols-2 gap-4">
            <Field label="Interest Group">{task.ig ?? "General Tasks"}</Field>
            <Field label="Level">{describeLevel(task.level).title}</Field>
            {task.hashtag && <Field label="Hashtag">{task.hashtag}</Field>}
            {task.channel && <Field label="Channel">{task.channel}</Field>}
            {task.event && <Field label="Event">{task.event}</Field>}
            <Field label="Published by">
              {task.company_name ?? "µLearn Foundation"}
            </Field>
          </dl>

          {hasDescription && (
            <MarkdownRenderer content={description} className="text-sm" />
          )}

          {!readOnly && !task.completed && (
            <section className="space-y-4">
              <h3 className="text-base font-bold">How to earn this karma</h3>
              <ol>
                <Step icon={Check} title="Do the task">
                  Keep a link or screenshot of your work.
                </Step>
                <Step icon={MessageSquare} title="Post it on Discord">
                  {task.channel
                    ? `In ${task.channel}`
                    : "In the task's channel"}
                  {task.hashtag && (
                    <>
                      , with{" "}
                      <span className="font-medium break-all text-foreground">
                        {task.hashtag}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-2 flex"
                        onClick={copyHashtag}
                      >
                        <Copy className="size-4" />
                        Copy hashtag
                      </Button>
                    </>
                  )}
                </Step>
                <Step icon={Zap} title="Get your karma">
                  Once your work is approved, {karma} karma is added to your
                  account.
                </Step>
              </ol>
            </section>
          )}
        </div>

        {!readOnly && !isUserLoading && (
          <SheetFooter className="border-t border-border p-6">
            {!user ? (
              <Button asChild>
                <Link href="/login?ruri=dashboard%2Fmujourney">
                  Sign in to submit
                </Link>
              </Button>
            ) : user.exist_in_guild ? (
              <Button asChild>
                <a href={discordUrl} target="_blank" rel="noopener noreferrer">
                  Open Discord
                </a>
              </Button>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  Connect your Discord account first to submit your work.
                </p>
                <Button asChild>
                  <Link href="/dashboard/connect-discord">Connect Discord</Link>
                </Button>
              </>
            )}
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
