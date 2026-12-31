import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

type HomeCardProps = {
  title: string;
  /** Link to the full list this card previews. */
  action?: { label: string; href: string };
  /** Shown beside the title when there is no link. */
  aside?: ReactNode;
  children: ReactNode;
};

/** Shell of a learner home card. Fills its row, so neighbours end level. */
export function HomeCard({ title, action, aside, children }: HomeCardProps) {
  return (
    <section
      aria-label={title}
      className="flex h-full min-w-0 flex-col rounded-2xl border border-border bg-card p-4 sm:p-5"
    >
      <div className="mb-4 flex min-h-8 items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        {action && (
          <Button asChild variant="outline" size="sm">
            <Link href={action.href}>{action.label}</Link>
          </Button>
        )}
        {aside}
      </div>
      {children}
    </section>
  );
}
