import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import type { SubmissionType } from "../schemas";
import { TypeTile } from "./type-tile";

interface BannerProps {
  /** The last word is shown in blue. */
  title: string;
  description: string;
  action?: ReactNode;
  hasArt?: boolean;
}

/** The pale blue title panel at the top of both Campus Score areas. */
export function Banner({ title, description, action, hasArt }: BannerProps) {
  const split = title.lastIndexOf(" ") + 1;
  return (
    <header className="flex items-center justify-between gap-6 rounded-3xl bg-brand-blue/10 p-5 sm:p-7">
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
          {title.slice(0, split)}
          <span className="text-brand-blue">{title.slice(split)}</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        {action && <div className="mt-4 max-sm:*:w-full">{action}</div>}
      </div>
      {hasArt && (
        <Image
          src="/images/illustrations/winners.svg"
          alt=""
          width={500}
          height={500}
          className="hidden h-auto w-40 shrink-0 md:block"
        />
      )}
    </header>
  );
}

interface RecordHeaderProps {
  type: SubmissionType;
  title: string;
  /** The line under the title: type, points, status. */
  meta: ReactNode;
  action?: ReactNode;
}

/** Title of one submission or task, with its type's icon. */
export function RecordHeader({ type, title, meta, action }: RecordHeaderProps) {
  return (
    <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <TypeTile type={type} />
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold text-foreground wrap-anywhere sm:text-3xl">
            {title}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
            {meta}
          </div>
        </div>
      </div>
      {action && (
        <div className="flex shrink-0 flex-wrap gap-2 max-sm:*:flex-1">
          {action}
        </div>
      )}
    </header>
  );
}

/** Something to act on, so it can't be mistaken for a plain message. */
export function Note({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  return (
    <Alert className="rounded-2xl border-warning/20 bg-warning/10 text-warning">
      <Icon aria-hidden="true" />
      <AlertTitle className="line-clamp-none">{title}</AlertTitle>
      <AlertDescription className="whitespace-pre-wrap text-foreground wrap-anywhere">
        {children}
      </AlertDescription>
    </Alert>
  );
}

/** Shaped like a submission or task page while it loads. */
export function RecordSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="flex items-center gap-4">
        <Skeleton className="size-10 shrink-0 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-8 w-2/3 max-w-md rounded-full" />
          <Skeleton className="h-4 w-1/2 max-w-xs rounded-full" />
        </div>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-4">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    </div>
  );
}
