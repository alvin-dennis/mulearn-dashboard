import { Zap } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import type { CampusLeaderboardItem } from "@/features/campus-manage/types";
import { HomeCard } from "../home-card";

type TopStudentsCardProps = {
  items?: CampusLeaderboardItem[];
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
};

export function TopStudentsCard({
  items = [],
  isLoading,
  error,
  onRetry,
}: TopStudentsCardProps) {
  const visible = items.slice(0, 4);
  return (
    <HomeCard title="Top Students">
      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : error ? (
        <QueryErrorState
          title="Couldn't load top students"
          error={error}
          onRetry={onRetry}
        />
      ) : visible.length === 0 ? (
        <StateDisplay
          variant="no-results"
          size="sm"
          titleAs="h3"
          className="py-4"
          title="No students ranked yet"
          description="Students on your campus show up here once they earn karma."
        />
      ) : (
        <>
          <ol className="divide-y divide-border rounded-2xl border border-border px-3">
            {visible.map((student, index) => (
              <li key={student.id} className="flex items-center gap-3 py-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-blue/10 text-sm font-bold text-brand-blue tabular-nums">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <Avatar className="size-7">
                      <AvatarImage
                        src={student.profilePic ?? undefined}
                        alt=""
                        className="object-cover"
                      />
                      <AvatarFallback className="bg-brand-blue/10 text-xs font-semibold text-brand-blue">
                        {student.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <Link
                      href={`/profile/${student.muid}`}
                      prefetch={false}
                      className="min-w-0 text-sm font-semibold text-foreground wrap-anywhere hover:text-brand-blue hover:underline"
                    >
                      {student.name}
                    </Link>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="warning" className="gap-1 tabular-nums">
                      <Zap className="size-3" aria-hidden="true" />
                      {student.karma.toLocaleString()}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {student.level} · {student.alumni ? "Alumni" : "Active"}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <Button asChild variant="outline" className="mt-3 self-start">
            <Link href="/dashboard/campus/manage">Full leaderboard</Link>
          </Button>
        </>
      )}
    </HomeCard>
  );
}
