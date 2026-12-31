import {
  CheckCircle2,
  CirclePlus,
  type LucideIcon,
  UserPlus,
  Zap,
} from "lucide-react";
import { useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import type { CampusRecentActivityItem } from "../../schemas/home.schema";
import { HomeCard } from "../home-card";

type Props = {
  items?: CampusRecentActivityItem[];
  isLoading?: boolean;
};

const PAGE_SIZE = 4;

const TYPE_ICONS: Record<string, LucideIcon> = {
  level_up: CheckCircle2,
  circle_created: CirclePlus,
  member_joined: UserPlus,
  karma_voucher: Zap,
};

function timeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const hours = Math.max(0, Math.floor(diff / 3_600_000));
  if (hours === 0) return "just now";
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function RecentActivityCard({ items, isLoading }: Props) {
  const [page, setPage] = useState(1);
  const shown = (items ?? []).slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <HomeCard title="Recent Campus Activity">
      {isLoading ? (
        <div className="space-y-5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="size-8 shrink-0 rounded-full" />
              <Skeleton className="h-4 flex-1 rounded-full" />
              <Skeleton className="h-3 w-10 shrink-0 rounded-full" />
            </div>
          ))}
        </div>
      ) : !items || items.length === 0 ? (
        <StateDisplay
          variant="no-results"
          size="sm"
          titleAs="h3"
          className="py-4"
          title="No recent activity"
          description="New members, circles and level-ups on your campus show up here."
        />
      ) : (
        <>
          <ol>
            {shown.map((item) => {
              const Icon = TYPE_ICONS[item.type] ?? Zap;
              return (
                <li
                  key={item.id}
                  className="relative flex gap-3 pb-5 before:absolute before:top-8 before:bottom-0 before:left-4 before:w-px before:bg-brand-blue/25 last:pb-0 last:before:hidden"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1 pt-1.5 wrap-anywhere">
                    <p className="text-sm font-semibold text-foreground">
                      {item.title}
                    </p>
                    {item.description && (
                      <p className="text-xs text-muted-foreground">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 pt-2 text-xs text-muted-foreground">
                    {timeAgo(item.created_at)}
                  </span>
                </li>
              );
            })}
          </ol>
          {items.length > PAGE_SIZE && (
            <Pagination
              currentPage={page}
              totalPages={Math.ceil(items.length / PAGE_SIZE)}
              onPageChange={setPage}
              perPage={PAGE_SIZE}
              totalCount={items.length}
            />
          )}
        </>
      )}
    </HomeCard>
  );
}
