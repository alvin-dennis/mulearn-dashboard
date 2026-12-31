"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface WelcomeChecklistProps {
  name: string;
  hasInterestGroup: boolean;
  hasDiscord: boolean;
  onHide: () => void;
}

/** First steps for a new learner. Replaces the greeting card until done or hidden. */
export function WelcomeChecklist({
  name,
  hasInterestGroup,
  hasDiscord,
  onHide,
}: WelcomeChecklistProps) {
  const steps = [
    { title: "Create your account", hint: "", isDone: true },
    {
      title: "Join an interest group",
      hint: "About 2 minutes",
      isDone: hasInterestGroup,
      // The profile is the only place where members change their groups.
      href: "/dashboard/profile",
      action: "Choose a group",
    },
    {
      title: "Connect Discord",
      hint: "You submit tasks there",
      isDone: hasDiscord,
      href: "/dashboard/connect-discord",
      action: "Connect Discord",
    },
  ];
  const nextIndex = steps.findIndex((step) => !step.isDone);
  const next = steps[nextIndex];

  return (
    <section aria-labelledby="welcome-title" className="space-y-5">
      <div className="rounded-2xl bg-linear-to-r from-brand-blue/5 to-brand-blue/20 p-6 lg:p-8">
        <h1
          id="welcome-title"
          className="text-2xl font-bold text-foreground md:text-3xl"
        >
          Welcome to <span className="text-brand-blue">µLearn</span>, {name}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Finish these steps and you&apos;re ready to earn karma.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {next?.href && (
            <Button asChild>
              <Link href={next.href}>{next.action}</Link>
            </Button>
          )}
          <Button type="button" variant="outline" onClick={onHide}>
            Hide for now
          </Button>
        </div>
      </div>

      <ol className="flex flex-col sm:flex-row">
        {steps.map((step, index) => {
          const isNext = index === nextIndex;
          return (
            <li
              key={step.title}
              aria-current={isNext ? "step" : undefined}
              className="relative flex flex-1 items-start gap-3 pb-5 last:pb-0 sm:flex-col sm:items-center sm:gap-2 sm:pb-0 sm:text-center"
            >
              {index > 0 && (
                <span
                  aria-hidden
                  className="absolute bottom-full left-5 h-5 w-px bg-brand-blue/30 sm:top-5 sm:right-1/2 sm:bottom-auto sm:left-auto sm:h-px sm:w-full"
                />
              )}
              <span
                aria-hidden
                className={cn(
                  "relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border bg-background text-sm font-bold tabular-nums text-muted-foreground",
                  isNext && "border-brand-blue bg-brand-blue text-on-brand",
                  step.isDone && "border-success/30 text-success",
                )}
              >
                {step.isDone ? <Check className="size-4" /> : `0${index + 1}`}
              </span>
              <span>
                <span className="block text-sm font-semibold text-foreground">
                  {step.title}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {step.isDone ? "Done" : step.hint}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
