import {
  ArrowRight,
  type LucideIcon,
  Pencil,
  UserMinus,
  UserPlus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  formatEventDate,
  formatEventTime,
  historyAction,
  historyTarget,
  historyTimestamp,
} from "../hooks";
import type { EventLog } from "../types";

function getIcon(action: string): LucideIcon {
  if (/removed|rejected/.test(action)) return UserMinus;
  if (/owner|collaborator/.test(action)) return UserPlus;
  return Pencil;
}

const asText = (value: unknown) => String(value ?? "None");

/** Who changed what, newest first. isShort leaves the old and new values out. */
export function EventHistory({
  entries,
  isShort,
}: {
  entries: EventLog[];
  isShort?: boolean;
}) {
  return (
    <ol className="relative space-y-5 before:absolute before:inset-y-2 before:left-4 before:border-l before:border-border">
      {entries.map((entry) => {
        const actor = entry.performed_by ?? entry.actor ?? entry.edited_by;
        const action = historyAction(entry);
        const target = historyTarget(entry);
        const Icon = getIcon(action);
        const time = historyTimestamp(entry);
        const changes = Object.entries(entry.changes ?? {});
        // Older entries only name the fields.
        const changedFields = Array.isArray(entry.changed_fields)
          ? entry.changed_fields
          : Object.keys(entry.changed_fields ?? {});

        return (
          <li key={entry.id} className="relative flex gap-3">
            <span className="z-10 size-8 shrink-0 rounded-full bg-card">
              <span className="flex size-8 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
                <Icon className="size-4" aria-hidden="true" />
              </span>
            </span>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-x-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground wrap-anywhere">
                    {actor?.full_name ?? "System"}
                    {actor && !isShort && (
                      <span className="font-normal text-muted-foreground">
                        {" "}
                        ({actor.muid})
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-muted-foreground wrap-anywhere">
                    {entry.summary ??
                      (target ? `${action} · ${target}` : action)}
                  </p>
                </div>
                <time
                  dateTime={time}
                  className="text-xs text-muted-foreground tabular-nums"
                >
                  {formatEventDate(time)}
                  {!isShort && `, ${formatEventTime(time)}`}
                </time>
              </div>

              {!isShort && changes.length > 0 && (
                <dl className="space-y-2">
                  {changes.map(([field, { from, to }]) => (
                    <div
                      key={field}
                      className="rounded-xl border border-border p-3 text-sm"
                    >
                      <dt className="font-medium text-foreground first-letter:uppercase">
                        {field.replace(/_/g, " ")}
                      </dt>
                      <dd className="mt-1 flex flex-wrap items-center gap-2 wrap-anywhere">
                        <span className="min-w-0 text-muted-foreground line-through">
                          {asText(from)}
                        </span>
                        <ArrowRight
                          className="size-3.5 shrink-0 text-muted-foreground"
                          role="img"
                          aria-label="changed to"
                        />
                        <span className="min-w-0 font-medium">
                          {asText(to)}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              {!isShort && changes.length === 0 && changedFields.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {changedFields.map((field) => (
                    <Badge key={field} variant="secondary">
                      {field.replace(/_/g, " ")}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
