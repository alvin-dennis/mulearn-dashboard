"use client";

import Link from "next/link";
import { useState } from "react";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { useUserProfile } from "@/features/auth";
import {
  ActivityDetailDialog,
  Facts,
  formatDateOnly,
  formatReviewMonth,
  getActivityStatusBadge,
  getISTDateString,
  monthlyReviewToActivity,
  type TTimesheet,
  timesheetToActivity,
  type UnifiedActivity,
  useInternOverview,
  useMonthlyReviewHistory,
  useTimesheetHistory,
  useTimesheetsPrefill,
} from "@/features/intern";
import {
  DailyHistory,
  TimesheetCalendar,
  WeekStrip,
} from "./components/timesheet-days";
import { HOURS_FIELD_ID, TimesheetForm } from "./components/timesheet-form";
import {
  formatDay,
  getMonthDays,
  getWeek,
  shiftMonth,
  type TDayContext,
} from "./lib/timesheet-days";

const CARD = "rounded-2xl border border-border bg-card p-4 sm:p-5";

export function TimesheetPageClient() {
  // Covers about a year of entries so older calendar months stay accurate.
  const historyQuery = useTimesheetHistory({
    page: 1,
    perPage: 366,
    sortBy: "-entry_date",
  });
  const prefillQuery = useTimesheetsPrefill();
  const { data: overview } = useInternOverview();
  const { data: profile } = useUserProfile();

  const today = getISTDateString();
  const [entryDate, setEntryDate] = useState("");
  const [month, setMonth] = useState(today.slice(0, 7));
  const [selectedActivity, setSelectedActivity] =
    useState<UnifiedActivity | null>(null);

  const header = (
    <>
      <BackLink href="/dashboard/intern" className="mb-2">
        Intern Overview
      </BackLink>
      <PageHeader
        title={
          <>
            Daily <span className="text-brand-blue">Timesheet</span>
          </>
        }
        description="Log what you worked on today. Missed yesterday? You can still log it."
      />
    </>
  );

  if (historyQuery.isLoading || prefillQuery.isLoading) {
    return (
      <div className="space-y-5">
        {header}
        <TimesheetSkeleton />
      </div>
    );
  }

  const failed = [historyQuery, prefillQuery].filter(
    (query) => query.error && !query.data,
  );
  if (failed.length > 0) {
    return (
      <div className="space-y-5">
        {header}
        <QueryErrorState
          title="We couldn't load your timesheets"
          error={failed[0].error}
          onRetry={() => {
            for (const query of failed) query.refetch();
          }}
        />
      </div>
    );
  }

  const entries = new Map<string, TTimesheet>();
  for (const timesheet of historyQuery.data?.data ?? []) {
    entries.set(timesheet.entry_date, timesheet);
  }
  const joined = (overview?.join_date || profile?.joined)?.slice(0, 10) ?? null;
  const context: TDayContext = { entries, today, joined };

  const availableDates = [today, getISTDateString(-1)].filter(
    (date) => !entries.has(date),
  );
  const selectedDate = availableDates.includes(entryDate)
    ? entryDate
    : (availableDates[0] ?? "");

  const days = getMonthDays(month, context);
  const monthLabel = formatDay(`${month}-01`, {
    month: "long",
    year: "numeric",
  });
  const openEntry = (entry: TTimesheet) =>
    setSelectedActivity(timesheetToActivity(entry));
  const todayEntry = entries.get(today);

  const renderForm = () => {
    if (prefillQuery.data?.on_leave) {
      return (
        <div className={CARD}>
          <StateDisplay
            variant="no-events"
            size="sm"
            title="You're on approved leave"
            description="Timesheets can't be submitted while you're on leave."
            action={
              <Button asChild size="sm">
                <Link href="/dashboard/intern/leave">Leave</Link>
              </Button>
            }
          />
        </div>
      );
    }
    if (availableDates.length === 0) {
      return (
        <div className={CARD}>
          <StateDisplay
            variant="no-tasks"
            size="sm"
            title="You've already submitted for today and yesterday"
            description="You can still edit them from Daily History."
            action={
              todayEntry && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => openEntry(todayEntry)}
                >
                  Open today
                </Button>
              )
            }
          />
        </div>
      );
    }
    return (
      <TimesheetForm
        availableDates={availableDates}
        entryDate={selectedDate}
        onEntryDateChange={setEntryDate}
        today={today}
        tasks={prefillQuery.data?.tasks ?? []}
        onDuplicate={() => void historyQuery.refetch()}
      />
    );
  };

  return (
    <div className="space-y-5">
      {header}
      <WeekStrip days={getWeek(context)} today={today} onOpen={openEntry} />

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">{renderForm()}</div>
        <div className="min-w-0 space-y-4">
          <TimesheetCalendar
            days={days}
            today={today}
            monthLabel={monthLabel}
            onPrevious={
              joined && month <= joined.slice(0, 7)
                ? undefined
                : () => setMonth(shiftMonth(month, -1))
            }
            onNext={
              month >= today.slice(0, 7)
                ? undefined
                : () => setMonth(shiftMonth(month, 1))
            }
            onOpen={openEntry}
          />
          <DailyHistory
            key={month}
            days={days}
            monthLabel={monthLabel}
            canLog={(date) =>
              availableDates.includes(date) && !prefillQuery.data?.on_leave
            }
            onOpen={openEntry}
            onLog={(date) => {
              setEntryDate(date);
              document.getElementById(HOURS_FIELD_ID)?.focus();
            }}
          />
        </div>
      </div>

      <LastReviewCard onOpen={setSelectedActivity} />

      <ActivityDetailDialog
        selectedItem={selectedActivity}
        onClose={() => setSelectedActivity(null)}
      />
    </div>
  );
}

/** The newest monthly review. Hidden until there is one. */
function LastReviewCard({
  onOpen,
}: {
  onOpen: (activity: UnifiedActivity) => void;
}) {
  const { data } = useMonthlyReviewHistory({ page: 1, perPage: 100 });
  const [review] = [...(data?.data ?? [])].sort((a, b) =>
    b.period_start.localeCompare(a.period_start),
  );
  if (!review) return null;

  return (
    <section aria-label="Monthly Review" className={`${CARD} space-y-4`}>
      <div>
        <h2 className="font-display text-lg font-bold text-foreground">
          Monthly Review
        </h2>
        <p className="text-sm text-muted-foreground">
          {formatReviewMonth(review)}
        </p>
      </div>
      <Facts
        items={[
          [
            "Period",
            `${formatDateOnly(review.period_start)} – ${formatDateOnly(review.period_end)}`,
          ],
          [
            "Monthly Rating",
            review.task_remarks?.rating
              ? `${review.task_remarks.rating} / 5`
              : "Not rated",
          ],
          ["Tasks Completed", review.tasks_completed?.length ?? 0],
          ["Leave Days", review.leave_days],
          ["Status", getActivityStatusBadge(review.status)],
        ]}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onOpen(monthlyReviewToActivity(review))}
      >
        Open review
      </Button>
    </section>
  );
}

function TimesheetSkeleton() {
  return (
    <>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {["mon", "tue", "wed", "thu", "fri", "sat", "sun"].map((day) => (
          <Skeleton key={day} className="h-20 rounded-2xl" />
        ))}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className={`${CARD} space-y-5 lg:col-span-2`}>
          <Skeleton className="h-6 w-40" />
          <div className="grid gap-2 sm:grid-cols-2">
            <Skeleton className="h-12 rounded-xl" />
            <Skeleton className="h-12 rounded-xl" />
          </div>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-10 w-40 rounded-full" />
        </div>
        <div className={`${CARD} space-y-4`}>
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-60 w-full" />
        </div>
      </div>
    </>
  );
}
