import { Landmark, School, Trophy, Users } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CampusSearchItem } from "../schemas";
import { SearchCard } from "./SearchCard";

/** A college or school in the search results. Schools have no page to open. */
export function CampusSearchCard({ campus }: { campus: CampusSearchItem }) {
  const Icon = campus.isSchool ? School : Landmark;
  return (
    <SearchCard
      media={
        <span
          aria-hidden="true"
          className="flex size-14 shrink-0 items-center justify-center self-start rounded-full bg-brand-blue/10 text-brand-blue"
        >
          <Icon className="size-7" />
        </span>
      }
      title={campus.title}
      subtitle={campus.code ?? ""}
      karma={campus.total_karma}
      label="Located in"
      noChips="Location not added"
      chips={[campus.district, campus.zone].filter((place) => place != null)}
      extra={
        <>
          <Badge variant="secondary" className="gap-1 tabular-nums">
            <Users className="size-3" aria-hidden="true" />
            {campus.user_count.toLocaleString()}{" "}
            {campus.user_count === 1 ? "member" : "members"}
          </Badge>
          {campus.rank && (
            <Badge variant="secondary" className="gap-1">
              <Trophy className="size-3" aria-hidden="true" />
              <span className="sr-only">Rank</span>#{campus.rank}
            </Badge>
          )}
          {campus.isSchool && <Badge variant="outline">School</Badge>}
        </>
      }
      actions={
        !campus.isSchool && (
          <Button asChild variant="outline" size="sm">
            <Link href={`/dashboard/campus/${campus.id}`} prefetch={false}>
              View Campus<span className="sr-only">: {campus.title}</span>
            </Link>
          </Button>
        )
      }
    />
  );
}
