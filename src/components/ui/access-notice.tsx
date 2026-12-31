import { Lock } from "lucide-react";
import type { ReactNode } from "react";

interface AccessNoticeProps {
  /** What is closed and when it opens, e.g. "Mentoring opens once you're approved". */
  title: string;
  /** What happens next. */
  description?: ReactNode;
  /** The one useful next step. */
  action?: ReactNode;
}

/**
 * For pages someone can reach but not use yet. Says why and what to do next,
 * so it never looks like an empty list or a failed load.
 */
export function AccessNotice({
  title,
  description,
  action,
}: AccessNoticeProps) {
  return (
    <section className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="rounded-full bg-brand-blue/10 p-4">
        <Lock className="size-7 text-brand-blue" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <h1 className="text-xl font-bold text-foreground">{title}</h1>
        {description && (
          <p className="max-w-md text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action}
    </section>
  );
}
