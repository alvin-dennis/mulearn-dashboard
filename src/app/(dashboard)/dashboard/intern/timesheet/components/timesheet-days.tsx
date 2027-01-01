"use client";

import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StateDisplay } from "@/components/ui/state-display";
import { getActivityStatusBadge, type TTimesheet } from "@/features/intern";
import { CardPager, useCardPages } from "@/features/shared";
import { cn } from "@/lib/utils";
import {
  DAY_LABELS,
  formatDay,
  getDayNumber,
  getWeekday,
  type TDayStatus,
  type TTimesheetDay,
} from "../lib/timesheet-days";

const CARD = "space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-5";
const FOCUS =
  "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring";

type OpenEntry = (entry: TTimesheet) => void;

const formatHours = (entry: TTimesheet) => {
  const hours = Number(entry.hours);
  return `${hours.toLocaleString()} ${hours === 1 ? "hour" : "hours"}`;
};

// ── This week ────────────────────────────────────────────────

const WEEK_TONES: Record<TDayStatus, string> = {
  submitted: "border-transparent bg-success/15 text-success",
  missing: "border-transparent bg-destructive/10 text-destructive",
  today: "border-brand-blue bg-brand-blue/10 text-brand-blue",
  none: "border-border bg-card text-muted-foreground",
};

export function WeekStrip({
  days,
  today,
  onOpen,
}: {
  days: TTimesheetDay[];
  today: string;
  onOpen: OpenEntry;
}) {
  return (
    <section aria-label="This week">
      <ol className="grid grid-cols-7 gap-1 sm:gap-2">
        {days.map(({ date, status, entry }) => {
          const className = cn(
            "flex h-full w-full flex-col items-center gap-0.5 rounded-xl border px-1 py-2 text-xs sm:rounded-2xl sm:py-3 sm:text-sm",
            WEEK_TONES[status],
            date === today && "border-brand-blue",
          );
          const Icon =
            status === "submitted" ? Check : status === "missing" ? X : null;
          const content = (
            <>
              <span>{formatDay(date, { weekday: "short" })}</span>
              <span className="text-base font-bold text-foreground">
                {getDayNumber(date)}
              </span>
              {Icon && <Icon className="size-3 sm:hidden" aria-hidden="true" />}
              <span className="max-sm:sr-only">
                {entry
                  ? `${Number(entry.hours).toLocaleString()} h`
                  : status === "none"
                    ? ""
                    : DAY_LABELS[status]}
              </span>
            </>
          );
          return (
            <li key={date}>
              {entry ? (
                <button
                  type="button"
                  aria-label={`Open the timesheet for ${formatDay(date)}, ${formatHours(entry)}`}
                  onClick={() => onOpen(entry)}
                  className={cn(className, FOCUS)}
                >
                  {content}
                </button>
              ) : (
                <div className={className}>{content}</div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// ── Month ────────────────────────────────────────────────────

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const DOTS: Partial<Record<TDayStatus, string>> = {
  submitted: "bg-success",
  missing: "bg-destructive",
};

export function TimesheetCalendar({
  days,
  today,
  monthLabel,
  onPrevious,
  onNext,
  onOpen,
}: {
  days: TTimesheetDay[];
  today: string;
  monthLabel: string;
  /** Left out when there is nothing to go to. */
  onPrevious?: () => void;
  onNext?: () => void;
  onOpen: OpenEntry;
}) {
  return (
    <section aria-label="Timesheet calendar" className={CARD}>
      <div className="flex items-center justify-between gap-2">
        <h2
          aria-live="polite"
          className="font-display text-lg font-bold text-foreground"
        >
          {monthLabel}
        </h2>
        <div className="flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Previous month"
            disabled={!onPrevious}
            onClick={onPrevious}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Next month"
            disabled={!onNext}
            onClick={onNext}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {WEEKDAYS.map((weekday) => (
          <span
            key={weekday}
            aria-hidden="true"
            className="text-xs font-semibold text-muted-foreground"
          >
            {weekday}
          </span>
        ))}
        {days.map(({ date, status, entry }, index) => {
          const isToday = date === today;
          const className = cn(
            "flex h-10 w-full flex-col items-center justify-center gap-0.5 rounded-lg",
            isToday
              ? "bg-brand-blue font-bold text-on-brand"
              : status === "none"
                ? "text-muted-foreground"
                : "font-semibold text-foreground",
            entry && FOCUS,
            entry && !isToday && "hover:bg-muted",
          );
          const label = `${formatDay(date)}, ${DAY_LABELS[status]}`;
          const content = (
            <>
              <span aria-hidden="true">{getDayNumber(date)}</span>
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full",
                  isToday && entry ? "bg-on-brand" : DOTS[status],
                )}
              />
            </>
          );
          return (
            <div
              key={date}
              style={
                index === 0
                  ? { gridColumnStart: getWeekday(date) + 1 }
                  : undefined
              }
            >
              {entry ? (
                <button
                  type="button"
                  aria-label={`${label}. Open it.`}
                  onClick={() => onOpen(entry)}
                  className={className}
                >
                  {content}
                </button>
              ) : (
                <div className={className}>
                  <span className="sr-only">{label}</span>
                  {content}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ── History ──────────────────────────────────────────────────

const HISTORY_SIZE = 4;

export function DailyHistory({
  days,
  monthLabel,
  canLog,
  onOpen,
  onLog,
}: {
  days: TTimesheetDay[];
  monthLabel: string;
  /** Whether a missed day can still be sent. */
  canLog: (date: string) => boolean;
  onOpen: OpenEntry;
  onLog: (date: string) => void;
}) {
  const shown = days
    .filter(({ status }) => status === "submitted" || status === "missing")
    .reverse();
  const submittedCount = shown.filter(({ entry }) => entry).length;
  const { visible, pager } = useCardPages(shown, HISTORY_SIZE);

  return (
    <section aria-label="Daily History" className={CARD}>
      <div>
        <h2 className="font-display text-lg font-bold text-foreground">
          Daily History
        </h2>
        <p className="text-sm text-muted-foreground">{monthLabel}</p>
      </div>

      {shown.length === 0 ? (
        <StateDisplay
          variant="no-results"
          size="sm"
          title="No timesheets this month"
          description="Days you send or miss show up here."
        />
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <Badge variant="success">Submitted ({submittedCount})</Badge>
            <Badge className="border-destructive/20 bg-destructive/10 text-destructive shadow-none hover:bg-destructive/10">
              Missed ({shown.length - submittedCount})
            </Badge>
          </div>
          <ul className="divide-y divide-border">
            {visible.map(({ date, entry }) => {
              const Icon = entry ? Check : X;
              return (
                <li key={date} className="flex gap-3 py-3 first:pt-0">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div>
                      <p className="font-semibold text-foreground">
                        {formatDay(date)}
                      </p>
                      <p className="line-clamp-2 text-sm text-muted-foreground wrap-anywhere">
                        {entry
                          ? `${formatHours(entry)} · ${entry.description}`
                          : canLog(date)
                            ? "You can still log it today"
                            : "No timesheet was sent"}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {entry ? (
                        getActivityStatusBadge("SUBMITTED")
                      ) : (
                        <Badge className="border-destructive/20 bg-destructive/10 text-destructive shadow-none hover:bg-destructive/10">
                          Missed
                        </Badge>
                      )}
                      {entry ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onOpen(entry)}
                        >
                          Open
                          <span className="sr-only"> {formatDay(date)}</span>
                        </Button>
                      ) : (
                        canLog(date) && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onLog(date)}
                          >
                            Log it
                          </Button>
                        )
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <CardPager {...pager} label="days" />
        </>
      )}
    </section>
  );
}
