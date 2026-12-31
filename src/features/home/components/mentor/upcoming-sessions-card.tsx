import { CalendarClock } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { formatShortDate } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import type { OverviewSessionListItem } from "../../schemas/home.schema";

type Props = {
  sessions: OverviewSessionListItem[];
  isLoading: boolean;
  error?: unknown;
  onRetry: () => void;
};

function avatarColor(userId: string): string {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return `var(--chart-${(Math.abs(hash) % 5) + 1})`;
}

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function formatDateTime(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  return {
    date: formatShortDate(iso),
    time: new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    }).format(d),
  };
}

const STATUS_STYLES: Record<string, string> = {
  SCHEDULED: "bg-success/15 text-success",
  PENDING: "bg-warning/15 text-warning",
  CANCELLED: "bg-destructive/15 text-destructive",
  COMPLETED: "bg-muted text-muted-foreground",
};

export function UpcomingSessionsCard({
  sessions,
  isLoading,
  error,
  onRetry,
}: Props) {
  // Not a link here, or pressing Retry would open the sessions page.
  if (error) {
    return (
      <Card className="h-full rounded-2xl border bg-card shadow-sm">
        <QueryErrorState
          title="Couldn't load your sessions"
          error={error}
          onRetry={onRetry}
        />
      </Card>
    );
  }

  return (
    <Link
      href="/dashboard/mentor/sessions"
      className="block outline-none hover:opacity-90 transition-opacity"
    >
      <Card className="rounded-2xl border bg-card shadow-sm h-full hover:border-primary/50 transition-colors">
        <CardHeader className="px-5 py-4">
          <div className="flex flex-row items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10">
              <CalendarClock className="size-4 text-primary" />
            </div>
            <CardTitle className="text-base font-bold text-foreground">
              Upcoming Sessions
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="px-5 pb-5 pt-0">
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <StateDisplay
              variant="no-events"
              size="sm"
              titleAs="h3"
              className="py-4"
              title="No upcoming sessions"
              description="Open this card to schedule one. It shows up here once it's set."
            />
          ) : (
            <div className="space-y-0">
              {sessions.map((session) => {
                const { date, time } = formatDateTime(session.starts_at);
                const color = avatarColor(session.id);
                const status = session.status;
                return (
                  <div
                    key={session.id}
                    className="flex items-center gap-3 border-b border-border py-3 last:border-b-0"
                  >
                    <div
                      className="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-primary-foreground"
                      style={{ backgroundColor: color }}
                    >
                      {initials(session.title)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {session.title}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {session.ig_name ??
                          (session.is_global ? "Global" : session.mode)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs font-medium text-foreground">
                        {date}
                      </p>
                      <p className="text-xs text-muted-foreground">{time}</p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        STATUS_STYLES[status] ??
                          "bg-muted text-muted-foreground",
                      )}
                    >
                      {status.charAt(0) + status.slice(1).toLowerCase()}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
