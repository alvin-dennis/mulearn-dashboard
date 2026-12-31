import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface EventStepsProps {
  /** Names the steps for screen readers. */
  label: string;
  steps: { label: string; hint?: string }[];
  /** Steps before this one are done. Use steps.length when all are. */
  current: number;
  onStepClick?: (index: number) => void;
  /** On phones, one step per row instead of numbers in a line. */
  isStacked?: boolean;
}

/** Numbered circles on a line: 01, 02, 03. */
export function EventSteps({
  label,
  steps,
  current,
  onStepClick,
  isStacked,
}: EventStepsProps) {
  return (
    <ol
      aria-label={label}
      className={cn("flex w-full", isStacked && "max-sm:flex-col")}
    >
      {steps.map((step, index) => {
        const isDone = index < current;
        const isCurrent = index === current;
        const content = (
          <>
            <span className="z-10 rounded-full bg-background">
              <span
                className={cn(
                  "flex size-10 items-center justify-center rounded-full text-sm font-bold",
                  isDone
                    ? "bg-success/10 text-success"
                    : isCurrent
                      ? "bg-brand-blue text-on-brand"
                      : "border border-border text-muted-foreground",
                )}
              >
                {isDone ? (
                  <Check className="size-4" aria-hidden="true" />
                ) : (
                  String(index + 1).padStart(2, "0")
                )}
              </span>
            </span>
            <span className="min-w-0">
              <span
                className={cn(
                  "block text-sm font-semibold",
                  !isDone && !isCurrent && "font-medium text-muted-foreground",
                  !isStacked && !isCurrent && "max-sm:sr-only",
                )}
              >
                {step.label}
                {isDone && <span className="sr-only"> (done)</span>}
              </span>
              {step.hint && (
                <span className="block text-xs text-muted-foreground">
                  {step.hint}
                </span>
              )}
            </span>
          </>
        );
        const contentClass = cn(
          "flex w-full flex-col items-center gap-2 rounded-2xl text-center",
          isStacked && "max-sm:flex-row max-sm:gap-3 max-sm:text-left",
        );

        return (
          <li
            key={step.label}
            aria-current={isCurrent ? "step" : undefined}
            className={cn(
              "relative min-w-0 flex-1 after:absolute after:left-1/2 after:top-5 after:h-px after:w-full after:bg-brand-blue/30 last:after:hidden",
              isStacked &&
                "max-sm:pb-4 max-sm:last:pb-0 max-sm:after:left-5 max-sm:after:h-full max-sm:after:w-px",
            )}
          >
            {onStepClick ? (
              <button
                type="button"
                onClick={() => onStepClick(index)}
                className={cn(
                  contentClass,
                  "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring",
                )}
              >
                {content}
              </button>
            ) : (
              <div className={contentClass}>{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
