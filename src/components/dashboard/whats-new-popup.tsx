"use client";

import { Sparkles, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { WhatsNewRelease } from "@/lib/whats-new";

interface WhatsNewPopupProps {
  release: WhatsNewRelease;
  onSeen: (version: string) => Promise<void>;
}

/** Opens once per release: it counts as seen as soon as it is on screen. */
export function WhatsNewPopup({ release, onSeen }: WhatsNewPopupProps) {
  const [open, setOpen] = useState(true);
  const { version, highlights, changeCount } = release;

  useEffect(() => {
    void onSeen(version);
  }, [version, onSeen]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* A bottom sheet on phones, a centred card from `sm` up. */}
      <DialogContent
        showCloseButton={false}
        className="gap-0 overflow-hidden rounded-3xl border-0 bg-card p-0 max-sm:top-auto max-sm:bottom-0 max-sm:max-w-full max-sm:translate-y-0 max-sm:rounded-b-none"
        onPointerDownOutside={(event) => event.preventDefault()}
      >
        <div className="relative shrink-0 bg-brand-blue px-5 pt-6 pb-5 text-on-brand sm:px-6">
          <DialogTitle className="pr-10 text-2xl leading-tight font-bold">
            What&apos;s new in µLearn
          </DialogTitle>
          <DialogDescription className="mt-1 font-medium text-on-brand">
            New in version {version}
          </DialogDescription>
          <DialogClose className="absolute top-4 right-4 flex size-10 cursor-pointer items-center justify-center rounded-full outline-none transition-colors hover:bg-on-brand/15 focus-visible:ring-2 focus-visible:ring-on-brand">
            <XIcon className="size-5" aria-hidden="true" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </div>

        <ul className="min-h-0 space-y-5 overflow-y-auto px-5 py-6 sm:px-6">
          {highlights.map(({ title, text }) => (
            <li key={`${title}:${text}`} className="flex gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                <Sparkles className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                {title && (
                  <p className="text-base leading-snug font-bold text-foreground">
                    {title}
                  </p>
                )}
                <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {text}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 flex-col-reverse gap-2 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:pb-6">
          <Button
            asChild
            variant="link"
            className="text-brand-blue max-sm:h-11 max-sm:w-full"
          >
            <Link href="/dashboard/changelog" onClick={() => setOpen(false)}>
              {changeCount === 1
                ? "Read more"
                : `See all ${changeCount} changes`}
            </Link>
          </Button>
          <Button
            className="max-sm:h-11 max-sm:w-full sm:px-6"
            onClick={() => setOpen(false)}
          >
            Got it
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
