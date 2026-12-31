import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { LeaderboardCardProps } from "@/features/leaderboard";

/** Who a row is about: photo, name and muid, or a campus and its code. */
export function LeaderboardCard({
  entry,
  showAvatar = true,
}: LeaderboardCardProps) {
  const content = (
    <>
      {showAvatar && (
        <Avatar className="size-9">
          <AvatarImage
            src={entry.profile_pic}
            alt=""
            className="object-cover"
          />
          <AvatarFallback className="bg-brand-blue/10 text-xs font-bold text-brand-blue">
            {entry.name?.charAt(0)?.toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}
      <span className="min-w-0 text-left">
        <span className="block font-semibold text-foreground wrap-anywhere group-hover:text-brand-blue">
          {entry.name}
        </span>
        {entry.detail && (
          <span className="block text-xs text-muted-foreground wrap-anywhere">
            {entry.detail}
          </span>
        )}
      </span>
    </>
  );
  const className = "flex w-fit items-center gap-3";

  return entry.link ? (
    <Link
      href={entry.link}
      prefetch={false}
      className={`${className} group rounded-full pr-2 outline-none focus-visible:ring-2 focus-visible:ring-ring`}
    >
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
