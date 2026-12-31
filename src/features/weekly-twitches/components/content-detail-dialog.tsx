"use client";

import { ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RemoteImage } from "@/components/ui/remote-image";
import { formatContentDate } from "../lib/format-date";
import { formatTime } from "../lib/format-time";
import type { ContentStatus } from "../schemas";
import { ContentStatusBadge } from "./content-status-badge";

export interface ContentDetailField {
  label: string;
  value: ReactNode;
}

interface ContentDetailDialogProps {
  title: string;
  programme: string;
  date: string;
  time?: string | null;
  status: ContentStatus;
  imageSrc?: string | null;
  fields: ContentDetailField[];
  description?: string | null;
  link?: string | null;
  linkLabel: string;
  /** The button that opens the link. */
  actionLabel: string;
  onClose: () => void;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-foreground wrap-anywhere">
        {children || "—"}
      </dd>
    </div>
  );
}

/** One session or episode: when it is first, then who and what, then Join. */
export function ContentDetailDialog({
  title,
  programme,
  date,
  time,
  status,
  imageSrc,
  fields,
  description,
  link,
  linkLabel,
  actionLabel,
  onClose,
}: ContentDetailDialogProps) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="rounded-2xl sm:max-w-xl">
        <DialogHeader className="pr-8 text-left">
          <DialogTitle className="wrap-anywhere">{title}</DialogTitle>
          <DialogDescription>{programme}</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto">
          {imageSrc && (
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-muted">
              <RemoteImage
                src={imageSrc}
                alt=""
                fill
                sizes="(min-width: 640px) 576px, 100vw"
                className="object-cover"
              />
            </div>
          )}

          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Field label="Date">{formatContentDate(date)}</Field>
            <Field label="Time">{formatTime(time)}</Field>
            <Field label="Status">
              <ContentStatusBadge status={status} />
            </Field>
            {fields.map((field) => (
              <Field key={field.label} label={field.label}>
                {field.value}
              </Field>
            ))}
          </dl>

          {description && (
            <p className="text-sm whitespace-pre-wrap text-foreground">
              {description}
            </p>
          )}

          <dl>
            <Field label={linkLabel}>{link}</Field>
          </dl>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Close
            </Button>
          </DialogClose>
          {link && (
            <Button asChild>
              <a href={link} target="_blank" rel="noopener noreferrer">
                {actionLabel}
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
