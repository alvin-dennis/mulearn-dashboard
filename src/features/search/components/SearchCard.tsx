import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { KarmaBadge } from "@/features/shared";
import { chipColor } from "@/lib/chip-colors";
import { cn } from "@/lib/utils";

const MAX_CHIPS = 3;

interface SearchCardProps {
  /** The photo or code, beside the title. */
  media: ReactNode;
  title: string;
  subtitle: string;
  karma: number;
  /** Says what the chips are. */
  label: string;
  chips: string[];
  /** Shown when there are no chips. */
  noChips: string;
  /** More badges, after the chips. */
  extra?: ReactNode;
  /** The buttons at the bottom, which share the full width. */
  actions?: ReactNode;
}

/** The card every search tab uses, for learners, mentors and campuses. */
export function SearchCard({
  media,
  title,
  subtitle,
  karma,
  label,
  chips,
  noChips,
  extra,
  actions,
}: SearchCardProps) {
  const names = Array.from(new Set(chips));
  const hidden = names.slice(MAX_CHIPS);

  return (
    <article className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-brand-blue/40">
      <div className="flex items-center gap-3">
        {media}
        <div className="min-w-0 space-y-1">
          <h2 className="text-base font-semibold leading-snug text-foreground wrap-break-word">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-muted-foreground wrap-anywhere">
              {subtitle}
            </p>
          )}
          <KarmaBadge karma={karma} />
        </div>
      </div>

      <div className="space-y-1.5">
        <p className="text-xs text-muted-foreground">
          {names.length > 0 ? label : noChips}
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          {names.slice(0, MAX_CHIPS).map((name) => (
            // A long name takes a second line, so it can always be read.
            <Badge
              key={name}
              variant="secondary"
              className={cn("max-w-full wrap-anywhere", chipColor(name))}
            >
              {name}
            </Badge>
          ))}
          {hidden.length > 0 && (
            <Badge variant="secondary" title={hidden.join(", ")}>
              +{hidden.length}
              <span className="sr-only"> more</span>
            </Badge>
          )}
          {extra}
        </div>
      </div>

      {actions && <div className="mt-auto flex gap-2 *:flex-1">{actions}</div>}
    </article>
  );
}
