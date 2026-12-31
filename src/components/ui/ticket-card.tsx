import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface TicketCardProps {
  /** The day on the stub. Shows `emptyLabel` when there isn't one. */
  date?: string | null;
  /** Under the day, like a time or "deadline". */
  caption: ReactNode;
  emptyLabel: string;
  /** Greys the stub out, for something that is over. */
  isMuted?: boolean;
  children: ReactNode;
  className?: string;
}

/** A card shaped like a ticket: the date on a stub, the details beside it. */
export function TicketCard({
  date,
  caption,
  emptyLabel,
  isMuted = false,
  children,
  className,
}: TicketCardProps) {
  const day = date ? new Date(date) : null;
  const hasDay = day !== null && !Number.isNaN(day.getTime());

  return (
    <Card
      className={cn(
        "h-full flex-row gap-0 overflow-hidden rounded-2xl py-0 shadow-none",
        className,
      )}
    >
      <div
        className={cn(
          "flex w-20 shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-card px-1 py-4 text-center text-xs font-semibold",
          isMuted
            ? "bg-muted text-muted-foreground"
            : "bg-brand-blue/10 text-brand-blue",
        )}
      >
        {hasDay ? (
          <>
            <span className="uppercase">
              {day.toLocaleDateString("en-IN", { month: "short" })}
            </span>
            <span className="font-display text-3xl leading-tight font-bold">
              {day.getDate()}
            </span>
          </>
        ) : (
          <span className="font-display text-base leading-tight font-bold">
            {emptyLabel}
          </span>
        )}
        <span>{caption}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2.5 p-4">{children}</div>
    </Card>
  );
}

export const TICKET_GRID_CLASS = "grid grid-cols-1 gap-4 lg:grid-cols-2";

export function TicketGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className={TICKET_GRID_CLASS} aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <Card
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed placeholder list
          key={index}
          className="flex-row gap-0 overflow-hidden rounded-2xl py-0 shadow-none"
        >
          <Skeleton className="w-20 shrink-0 rounded-none" />
          <div className="flex-1 space-y-3 p-4">
            <Skeleton className="h-5 w-2/3 rounded-full" />
            <Skeleton className="h-4 w-1/2 rounded-full" />
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-8 w-28 rounded-full" />
          </div>
        </Card>
      ))}
    </div>
  );
}
