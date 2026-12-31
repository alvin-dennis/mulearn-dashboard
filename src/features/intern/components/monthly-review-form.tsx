"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { type ReactNode, useEffect } from "react";
import { type FieldPath, useForm } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { MarkdownRenderer } from "@/components/ui/markdown-renderer";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatPanel } from "@/components/ui/stat-panel";
import { StateDisplay } from "@/components/ui/state-display";
import { Textarea } from "@/components/ui/textarea";
import { useUserInfo } from "@/features/auth";
import { CardPager, useCardPages } from "@/features/shared";
import {
  getFieldErrors,
  useEditMonthlyReview,
  useInternOverview,
  useMonthlyReviewCurrent,
  useMonthlyReviewDetail,
  useMonthlyReviewPrefill,
  useSubmitMonthlyReview,
} from "../hooks/use-intern";
import {
  MONTHLY_REVIEW_FIELD_MAX,
  MONTHLY_REVIEW_TEXT_MAX,
  type MonthlyReviewFormValues,
  monthlyReviewSchema,
} from "../schemas";
import type {
  TMonthlyReview,
  TMonthlyReviewPayload,
  TMonthlyReviewPrefillTask,
} from "../types";
import {
  formatDateOnly,
  formatReviewMonth,
  formatTaskStatus,
} from "../utils/intern-helpers";
import { ChoiceGroup } from "./choice-group";
import { Facts, TextBlock } from "./detail-parts";

const CARD = "rounded-2xl border border-border bg-card p-4 sm:p-5";

const RATINGS = [
  { value: "1", label: "1 Very Challenging" },
  { value: "2", label: "2 Challenging" },
  { value: "3", label: "3 Satisfactory" },
  { value: "4", label: "4 Good" },
  { value: "5", label: "5 Excellent" },
];

const EMPTY_VALUES: MonthlyReviewFormValues = {
  monthlyReview: "",
  rating: "",
  learnings: "",
  challengesFaced: "",
  nextMonthPlan: "",
  blockers: "",
  suggestions: "",
};

type TTextField = {
  name: Exclude<FieldPath<MonthlyReviewFormValues>, "rating">;
  label: string;
  placeholder: string;
  max: number;
  rows: number;
};

const TEXT_FIELDS: TTextField[] = [
  {
    name: "monthlyReview",
    label: "Monthly review",
    placeholder: "Sum up your month",
    max: MONTHLY_REVIEW_TEXT_MAX,
    rows: 4,
  },
  {
    name: "learnings",
    label: "Key Learnings",
    placeholder: "What did you learn this month?",
    max: MONTHLY_REVIEW_FIELD_MAX,
    rows: 3,
  },
  {
    name: "challengesFaced",
    label: "Challenges Faced",
    placeholder: "What challenges did you face?",
    max: MONTHLY_REVIEW_FIELD_MAX,
    rows: 3,
  },
  {
    name: "nextMonthPlan",
    label: "Next Month Plan",
    placeholder: "What do you want to do next month?",
    max: MONTHLY_REVIEW_FIELD_MAX,
    rows: 3,
  },
  {
    name: "blockers",
    label: "Blockers (optional)",
    placeholder: "Is anything blocking you?",
    max: MONTHLY_REVIEW_FIELD_MAX,
    rows: 2,
  },
  {
    name: "suggestions",
    label: "Suggestions (optional)",
    placeholder: "What could we do better?",
    max: MONTHLY_REVIEW_FIELD_MAX,
    rows: 2,
  },
];

/** Backend field name → form field name. */
const FIELD_MAP: Record<string, FieldPath<MonthlyReviewFormValues>> = {
  monthly_review: "monthlyReview",
  rating: "rating",
  learnings: "learnings",
  challenges_faced: "challengesFaced",
  next_month_plan: "nextMonthPlan",
  blockers: "blockers",
  suggestions: "suggestions",
};

function reviewToValues(review: TMonthlyReview): MonthlyReviewFormValues {
  return {
    monthlyReview: review.monthly_review || "",
    rating: review.task_remarks?.rating
      ? String(review.task_remarks.rating)
      : "",
    learnings: review.task_remarks?.learnings || "",
    challengesFaced: review.task_remarks?.challenges_faced || "",
    nextMonthPlan: review.task_remarks?.next_month_plan || "",
    blockers: review.blockers || "",
    suggestions: review.suggestions || "",
  };
}

function valuesToPayload(v: MonthlyReviewFormValues): TMonthlyReviewPayload {
  return {
    monthly_review: v.monthlyReview?.trim() || null,
    rating: v.rating ? Number(v.rating) : null,
    learnings: v.learnings?.trim() || null,
    challenges_faced: v.challengesFaced?.trim() || null,
    next_month_plan: v.nextMonthPlan?.trim() || null,
    blockers: v.blockers?.trim() || null,
    suggestions: v.suggestions?.trim() || null,
  };
}

/** Read-only summary of a saved review (last month's). */
function ReviewSummary({ review }: { review: TMonthlyReview }) {
  const remarks = review.task_remarks;
  return (
    <div className="space-y-4">
      <Facts
        items={[
          ["Team", review.team?.name || "—"],
          ["Leave days", review.leave_days],
          ["Rating", remarks?.rating ? `${remarks.rating} / 5` : "Not rated"],
        ]}
      />
      {review.monthly_review && (
        <MarkdownRenderer
          content={review.monthly_review}
          className="rounded-xl bg-muted/50 p-4 text-sm"
        />
      )}
      <TextBlock label="Key Learnings" text={remarks?.learnings} />
      <TextBlock label="Challenges Faced" text={remarks?.challenges_faced} />
      <TextBlock label="Next Month Plan" text={remarks?.next_month_plan} />
      <TextBlock label="Blockers" text={review.blockers} />
      <TextBlock label="Suggestions" text={review.suggestions} />
      <TextBlock label="Reviewer Note" text={review.review_note} />
    </div>
  );
}

function TasksThisMonth({ tasks }: { tasks: TMonthlyReviewPrefillTask[] }) {
  const { visible, pager } = useCardPages(tasks, 5);
  return (
    <section aria-label="Tasks this month" className={`${CARD} space-y-3`}>
      <div>
        <h2 className="font-display text-lg font-bold text-foreground">
          Tasks this month
        </h2>
        <p className="text-sm text-muted-foreground">
          {tasks.length === 0
            ? "No tasks due this month."
            : "Completed and in-review tasks are attached for you."}
        </p>
      </div>
      {tasks.length > 0 && (
        <ul className="divide-y divide-border">
          {visible.map((task) => (
            <li
              key={task.task_id}
              className="flex items-center justify-between gap-3 py-2.5"
            >
              <span className="min-w-0 text-sm font-medium text-foreground wrap-anywhere">
                {task.title}
              </span>
              <Badge variant="secondary" className="shrink-0">
                {formatTaskStatus(task.status)}
              </Badge>
            </li>
          ))}
        </ul>
      )}
      <CardPager {...pager} label="tasks" />
    </section>
  );
}

interface MonthlyReviewFormProps {
  onSuccess?: () => void;
}

/**
 * Monthly review form. What it shows depends on the prefill:
 * - window closed → next window + last review (read-only)
 * - open, no review → empty form (POST)
 * - open, PENDING → prefilled form (PATCH)
 * - open, REJECTED → reviewer note + prefilled form (POST = resubmit)
 * - open, APPROVED → approved message
 */
export function MonthlyReviewForm({ onSuccess }: MonthlyReviewFormProps) {
  const { data: userData } = useUserInfo();
  const { data: overview } = useInternOverview();
  const {
    data: prefill,
    isLoading: isPrefillLoading,
    error: prefillError,
    refetch: refetchPrefill,
  } = useMonthlyReviewPrefill();
  const existing = prefill?.existing_review ?? null;
  const isWindowOpen = !!prefill?.window_open;

  const { data: existingReview, isLoading: isExistingLoading } =
    useMonthlyReviewDetail(
      isWindowOpen && existing && existing.status !== "APPROVED"
        ? existing.id
        : undefined,
    );
  const { data: current } = useMonthlyReviewCurrent();

  const submitMutation = useSubmitMonthlyReview();
  const editMutation = useEditMonthlyReview({ showsFieldErrors: true });
  const isSaving = submitMutation.isPending || editMutation.isPending;

  const form = useForm<MonthlyReviewFormValues>({
    resolver: zodResolver(monthlyReviewSchema),
    defaultValues: EMPTY_VALUES,
  });

  // Prefill the form from the existing PENDING / REJECTED review.
  useEffect(() => {
    form.reset(existingReview ? reviewToValues(existingReview) : EMPTY_VALUES);
  }, [existingReview, form]);

  const applyFieldErrors = (error: unknown) => {
    const fieldErrors = getFieldErrors(error);
    if (!fieldErrors) return;
    for (const [field, messages] of Object.entries(fieldErrors)) {
      const name = FIELD_MAP[field];
      if (name) form.setError(name, { message: messages[0] });
    }
  };

  const onSubmit = (values: MonthlyReviewFormValues) => {
    const payload = valuesToPayload(values);
    const options = {
      onSuccess: () => onSuccess?.(),
      onError: applyFieldErrors,
    };
    if (existing?.status === "PENDING") {
      editMutation.mutate({ id: existing.id, payload }, options);
    } else {
      submitMutation.mutate(
        { payload, isResubmit: existing?.status === "REJECTED" },
        options,
      );
    }
  };

  if (isPrefillLoading || (isExistingLoading && !!existing)) {
    return <ReviewSkeleton />;
  }

  if (!prefill) {
    return (
      <QueryErrorState
        title="We couldn't load the monthly review"
        error={prefillError}
        onRetry={() => refetchPrefill()}
      />
    );
  }

  // ── Window closed ──────────────────────────────────────────
  if (!isWindowOpen) {
    const lastReview = current?.review ?? null;
    return (
      <div className="space-y-5">
        <StateDisplay
          variant="no-events"
          title="Submission window closed"
          description={`The ${formatReviewMonth(prefill)} review opens on ${formatDateOnly(prefill.opens_on)} and closes on ${formatDateOnly(prefill.closes_on)} (IST).`}
          action={
            <Button asChild>
              <Link href="/dashboard/intern/quest-log">Activity Log</Link>
            </Button>
          }
        />
        {current?.window && (
          <section aria-label="Last review" className={`${CARD} space-y-4`}>
            <h2 className="font-display text-lg font-bold text-foreground">
              Last review · {formatReviewMonth(current.window)}
            </h2>
            {lastReview ? (
              <ReviewSummary review={lastReview} />
            ) : (
              <p className="text-sm text-muted-foreground">
                No review was submitted for {formatReviewMonth(current.window)}.
              </p>
            )}
          </section>
        )}
      </div>
    );
  }

  // ── Approved ───────────────────────────────────────────────
  if (existing?.status === "APPROVED") {
    return (
      <Notice
        title={`${formatReviewMonth(prefill)} review approved`}
        className="bg-success/10"
      >
        {existing.review_note ||
          "Great work this month. Your review has been approved."}
      </Notice>
    );
  }

  const isPendingEdit = existing?.status === "PENDING";
  const isRejected = existing?.status === "REJECTED";
  const submitLabel = isPendingEdit
    ? "Update review"
    : isRejected
      ? "Send again"
      : "Submit review";

  return (
    <div className="space-y-4">
      {isRejected && (
        <Notice title="Your review was sent back" className="bg-destructive/10">
          {existing?.review_note || "No note was left by the reviewer."} You can
          update and send it again until {formatDateOnly(prefill.closes_on)}.
        </Notice>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className={`${CARD} min-w-0 space-y-5 lg:col-span-2`}
          >
            <FormField
              control={form.control}
              name="rating"
              render={({ field }) => (
                <FormItem>
                  <h2 className="font-display text-lg font-bold text-foreground">
                    How was your month?
                  </h2>
                  <ChoiceGroup
                    legend="How was your month?"
                    isLegendHidden
                    options={RATINGS}
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    className="sm:grid-cols-5 [&_label]:items-start"
                  />
                  <FormMessage />
                </FormItem>
              )}
            />

            <p className="text-sm text-muted-foreground">
              Fill in at least one of the next four. The rest can stay empty.
            </p>

            {TEXT_FIELDS.map(({ name, label, placeholder, max, rows }) => (
              <FormField
                key={name}
                control={form.control}
                name={name}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{label}</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        value={field.value ?? ""}
                        rows={rows}
                        maxLength={max}
                        placeholder={placeholder}
                      />
                    </FormControl>
                    <div className="flex justify-between gap-3">
                      <FormMessage />
                      <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                        {(field.value ?? "").length}/{max}
                      </span>
                    </div>
                  </FormItem>
                )}
              />
            ))}

            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving…" : submitLabel}
            </Button>
          </form>
        </Form>

        <aside aria-label="Your month" className="min-w-0 space-y-4">
          <StatPanel
            label="Your month in numbers"
            stats={[
              {
                label: "Tasks this month",
                value: prefill.tasks.length.toLocaleString(),
              },
              {
                label: "Leave Days",
                value: prefill.leave_days.toLocaleString(),
              },
            ]}
          />
          <section className={`${CARD} space-y-2`}>
            <h2 className="font-display text-lg font-bold text-foreground">
              Tips for a quick review
            </h2>
            <p className="text-sm text-foreground">
              Name one thing you finished, one thing you learned and one thing
              you want next month. Your tasks are listed below so you do not
              have to remember them.
            </p>
          </section>
          <TasksThisMonth tasks={prefill.tasks} />
          <section aria-label="Submitting as" className={CARD}>
            <Facts
              items={[
                ["Full Name", userData?.full_name || "—"],
                ["muid", userData?.muid || "—"],
                ["Team", overview?.team?.name || "—"],
              ]}
            />
          </section>
        </aside>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        Reviews move from <Badge variant="warning">Pending</Badge> to{" "}
        <Badge variant="success">Approved</Badge> or{" "}
        <Badge className="border-destructive/20 bg-destructive/10 text-destructive shadow-none hover:bg-destructive/10">
          Rejected
        </Badge>
      </div>
    </div>
  );
}

function Notice({
  title,
  className,
  children,
}: {
  title: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <div role="status" className={`rounded-xl p-4 text-sm ${className}`}>
      <p className="font-semibold text-foreground">{title}</p>
      <p className="mt-1 text-foreground wrap-anywhere">{children}</p>
    </div>
  );
}

function ReviewSkeleton() {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-3">
      <div className={`${CARD} space-y-5 lg:col-span-2`}>
        <Skeleton className="h-6 w-48" />
        <div className="grid gap-2 sm:grid-cols-5">
          {RATINGS.map(({ value }) => (
            <Skeleton key={value} className="h-14 rounded-xl" />
          ))}
        </div>
        {TEXT_FIELDS.map(({ name }) => (
          <div key={name} className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-20 w-full" />
          </div>
        ))}
      </div>
      <div className="space-y-4">
        <Skeleton className="h-28 rounded-3xl" />
        <Skeleton className="h-36 rounded-2xl" />
      </div>
    </div>
  );
}
