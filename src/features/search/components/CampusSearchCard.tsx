import { ArrowRight, MapPin, Trophy, Users } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { CampusSearchResult, SearchType } from "../schemas";

interface CampusSearchCardProps {
  campus: CampusSearchResult;
  searchType?: SearchType;
}

export function CampusSearchCard({
  campus,
  searchType,
}: CampusSearchCardProps) {
  // Schools have no campus page to open.
  const isSchool = searchType === "school";
  const location = [campus.district, campus.zone].filter(Boolean).join(", ");
  const place = [campus.code, location].filter(Boolean).join(" · ");
  const memberCount = campus.user_count;

  return (
    <article
      className={`group relative flex h-full flex-col rounded-2xl border border-border bg-card p-4 ${
        isSchool
          ? ""
          : "transition-colors focus-within:border-brand-blue hover:border-brand-blue/50"
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-xs font-bold text-brand-blue"
        >
          {(campus.code || campus.title).slice(0, 3).toUpperCase()}
        </span>
        <h2 className="min-w-0 flex-1 self-center text-base font-semibold leading-snug text-foreground wrap-anywhere">
          {isSchool ? (
            campus.title
          ) : (
            <Link
              href={`/dashboard/campus/${campus.id}`}
              prefetch={false}
              className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
            >
              {campus.title}
            </Link>
          )}
        </h2>
        {campus.rank && (
          <Badge variant="secondary" className="shrink-0 gap-1">
            <Trophy className="size-3" aria-hidden="true" />
            <span className="sr-only">Rank</span>#{campus.rank}
          </Badge>
        )}
      </div>

      <div className="mt-3 space-y-1 text-sm text-muted-foreground">
        {place && (
          <div className="flex items-start gap-1.5">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 wrap-anywhere">{place}</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <Users className="size-4 shrink-0" aria-hidden="true" />
          {memberCount.toLocaleString()}{" "}
          {memberCount === 1 ? "member" : "members"}
        </div>
      </div>

      {!isSchool && (
        <div className="mt-auto pt-3">
          <div
            aria-hidden="true"
            className="flex items-center justify-end gap-1 border-t border-border pt-3 text-sm font-medium text-brand-blue"
          >
            View campus
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>
      )}
    </article>
  );
}
