import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { LeaderboardEntry, PodiumProps } from "@/features/leaderboard";
import { KarmaBadge } from "@/features/shared";
import { cn } from "@/lib/utils";

// First stands in the middle and tallest. The list itself stays in rank order.
const STEPS = [
  { order: "order-2", height: "pb-10", medal: "bg-warning text-overlay" },
  {
    order: "order-1",
    height: "pb-6",
    medal: "bg-muted-foreground/40 text-foreground",
  },
  { order: "order-3", height: "pb-2", medal: "bg-chart-5 text-overlay" },
];

function PodiumStep({
  entry,
  medal,
  height,
  showAvatar,
  unit,
}: {
  entry: LeaderboardEntry;
  medal: string;
  height: string;
} & Pick<PodiumProps, "showAvatar" | "unit">) {
  const className = cn(
    "flex h-full flex-col items-center gap-1.5 rounded-t-2xl bg-card px-2 pt-3 text-center sm:px-4",
    height,
  );
  const content = (
    <>
      <span
        className={cn(
          "flex size-10 items-center justify-center rounded-full font-display text-lg font-bold sm:size-11",
          medal,
        )}
      >
        <span className="sr-only">Rank </span>
        {entry.rank}
      </span>
      {showAvatar && (
        <Avatar className="size-12 sm:size-14">
          <AvatarImage
            src={entry.profile_pic}
            alt=""
            className="object-cover"
          />
          <AvatarFallback className="bg-brand-blue/10 font-bold text-brand-blue">
            {entry.name?.charAt(0)?.toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}
      <span className="line-clamp-3 text-sm leading-tight font-semibold text-foreground wrap-anywhere group-hover:text-brand-blue sm:text-base">
        {entry.name}
      </span>
      {entry.detail && (
        <span className="hidden max-w-full truncate text-xs text-muted-foreground sm:block">
          {entry.detail}
        </span>
      )}
      <KarmaBadge karma={entry.karma} unit={unit} />
    </>
  );

  return entry.link ? (
    <Link
      href={entry.link}
      prefetch={false}
      className={cn(
        className,
        "group outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
      )}
    >
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}

export function Podium({ entries, showAvatar = true, unit }: PodiumProps) {
  const top3 = entries.slice(0, 3);
  if (top3.length === 0) return null;

  return (
    <section
      aria-label="Top three"
      className="rounded-3xl bg-brand-blue/10 px-3 pt-5 sm:px-6"
    >
      <ol className="mx-auto flex max-w-2xl items-end justify-center gap-2 sm:gap-4">
        {top3.map((entry, index) => (
          <li
            key={entry.id}
            className={cn("min-w-0 flex-1", STEPS[index].order)}
          >
            <PodiumStep
              entry={entry}
              medal={STEPS[index].medal}
              height={STEPS[index].height}
              showAvatar={showAvatar}
              unit={unit}
            />
          </li>
        ))}
      </ol>
    </section>
  );
}
