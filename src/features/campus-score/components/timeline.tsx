import {
  Check,
  FileText,
  type LucideIcon,
  MessageSquareWarning,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatDateTime } from "../lib/format";
import type { SubmissionStatus, TimelineEntry } from "../schemas";
import { StatusBadge } from "./status-badge";

const LOOKS: Record<SubmissionStatus, { icon: LucideIcon; colour: string }> = {
  DRAFT: { icon: FileText, colour: "bg-muted text-muted-foreground" },
  SUBMITTED: { icon: Send, colour: "bg-brand-blue/10 text-brand-blue" },
  RESUBMITTED: {
    icon: RotateCcw,
    colour: "bg-brand-purple/10 text-brand-purple",
  },
  CHANGES_REQUESTED: {
    icon: MessageSquareWarning,
    colour: "bg-warning/10 text-warning",
  },
  APPROVED: { icon: Check, colour: "bg-success/10 text-success" },
  REJECTED: { icon: X, colour: "bg-destructive/10 text-destructive" },
  REVOKED: { icon: X, colour: "bg-destructive/10 text-destructive" },
};

export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <Card className="gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>History</CardTitle>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">Not submitted yet.</p>
        ) : (
          <ol className="relative space-y-5 before:absolute before:inset-y-2 before:left-4 before:border-l before:border-border">
            {entries.map((entry) => {
              const { icon: Icon, colour } =
                LOOKS[entry.status as SubmissionStatus] ?? LOOKS.DRAFT;
              return (
                <li
                  key={`${entry.created_at}-${entry.status}`}
                  className="relative flex gap-3"
                >
                  <span className="z-10 size-8 shrink-0 rounded-full bg-card">
                    <span
                      className={cn(
                        "flex size-8 items-center justify-center rounded-full",
                        colour,
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                  </span>
                  <div className="min-w-0 space-y-1">
                    {entry.status && (
                      <StatusBadge status={entry.status as SubmissionStatus} />
                    )}
                    <p className="text-xs text-muted-foreground">
                      {entry.created_by?.full_name ?? "Unknown user"} ·{" "}
                      {formatDateTime(entry.created_at)}
                    </p>
                    {entry.note && (
                      <p className="whitespace-pre-wrap text-sm wrap-anywhere">
                        {entry.note}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
