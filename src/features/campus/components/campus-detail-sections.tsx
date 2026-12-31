"use client";

import { Users, Zap } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { BarList } from "@/components/ui/bar-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getClusterStyle } from "@/features/interest-groups/lib/cluster";
import type {
  ActiveIgChapter,
  CampusLead,
  ExecomMember,
  KarmaByCluster,
  LeaderboardEntry,
} from "../types";

/** Rows a side card shows before "See all". */
const FIRST_ROWS = 5;

const plural = (count: number, word: string) =>
  `${count.toLocaleString()} ${word}${count === 1 ? "" : "s"}`;

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

function SectionCard({
  title,
  count,
  children,
}: {
  title: string;
  count?: number;
  children: ReactNode;
}) {
  return (
    <Card className="gap-4 rounded-2xl shadow-none">
      <CardHeader className="flex items-center gap-2">
        <CardTitle>{title}</CardTitle>
        {count !== undefined && (
          <Badge variant="secondary">{count.toLocaleString()}</Badge>
        )}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

/** Photo, name and one line about a person, linked to their profile. */
function Person({
  name,
  muid,
  picture,
  detail,
}: {
  name: string;
  muid: string;
  picture?: string | null;
  detail: ReactNode;
}) {
  return (
    <Link
      href={`/profile/${muid}`}
      prefetch={false}
      className="group flex min-w-0 items-center gap-3 rounded-full pr-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Avatar>
        <AvatarImage
          src={picture ?? undefined}
          alt=""
          className="object-cover"
        />
        <AvatarFallback className="bg-brand-blue/10 text-xs font-bold text-brand-blue">
          {getInitials(name)}
        </AvatarFallback>
      </Avatar>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-foreground group-hover:text-brand-blue">
          {name}
        </span>
        <span className="block text-xs text-muted-foreground wrap-anywhere">
          {detail}
        </span>
      </span>
    </Link>
  );
}

/** The first rows of a list, and a button for the rest. */
function ShortList<T>({
  items,
  getKey,
  renderItem,
}: {
  items: T[];
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
}) {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? items : items.slice(0, FIRST_ROWS);
  return (
    <>
      <ul className="divide-y divide-border">
        {shown.map((item) => (
          <li key={getKey(item)} className="py-3 first:pt-0 last:pb-0">
            {renderItem(item)}
          </li>
        ))}
      </ul>
      {items.length > FIRST_ROWS && (
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          aria-expanded={showAll}
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "Show fewer" : `See all ${items.length}`}
        </Button>
      )}
    </>
  );
}

export function CampusLeadCard({ lead }: { lead?: CampusLead | null }) {
  if (!lead) return null;
  return (
    <SectionCard title="Campus Lead">
      <Person
        name={lead.full_name}
        muid={lead.muid}
        picture={lead.profile_pic}
        detail={`${lead.role} · ${lead.muid}`}
      />
    </SectionCard>
  );
}

export function ExecomCard({ execom }: { execom?: ExecomMember[] }) {
  if (!execom || execom.length === 0) return null;
  return (
    <SectionCard title="Execom" count={execom.length}>
      <ShortList
        items={execom}
        getKey={(member) => `${member.user_id}-${member.role_title}`}
        renderItem={(member) => (
          <Person
            name={member.full_name}
            muid={member.muid}
            detail={member.role_title}
          />
        )}
      />
    </SectionCard>
  );
}

export function TopLeaderboardCard({
  entries,
}: {
  entries?: LeaderboardEntry[];
}) {
  if (!entries || entries.length === 0) return null;
  return (
    <SectionCard title="Top 10 Campus Leaderboard">
      <ol className="divide-y divide-border">
        {entries.map((entry) => (
          <li
            key={entry.user_id}
            className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
          >
            <span className="w-6 shrink-0 text-center font-display text-lg font-bold text-brand-blue tabular-nums">
              {entry.rank}
            </span>
            <div className="min-w-0 flex-1">
              <Person
                name={entry.full_name}
                muid={entry.muid}
                picture={entry.profile_pic}
                detail={entry.muid}
              />
            </div>
            <Badge variant="warning" className="shrink-0 gap-1 tabular-nums">
              <Zap className="size-3" aria-hidden="true" />
              {entry.karma.toLocaleString()}
              <span className="sr-only">karma</span>
            </Badge>
          </li>
        ))}
      </ol>
    </SectionCard>
  );
}

export function ActiveIgChaptersCard({
  chapters,
}: {
  chapters?: ActiveIgChapter[];
}) {
  if (!chapters || chapters.length === 0) return null;
  return (
    <SectionCard title="Active IG Chapters" count={chapters.length}>
      <ShortList
        items={chapters}
        getKey={(chapter) => chapter.ig_chapter_id}
        renderItem={(chapter) => (
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
              <Users className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground wrap-anywhere">
                {chapter.ig_name}
              </p>
              <p className="text-xs text-muted-foreground wrap-anywhere">
                {chapter.ig_code} · {plural(chapter.member_count, "member")}
              </p>
              {chapter.lead && (
                <p className="text-xs text-muted-foreground wrap-anywhere">
                  Lead: {chapter.lead.full_name}
                </p>
              )}
            </div>
          </div>
        )}
      />
    </SectionCard>
  );
}

export function KarmaByClusterCard({
  clusters,
}: {
  clusters?: KarmaByCluster;
}) {
  const entries = Object.entries(clusters ?? {});
  if (entries.length === 0) return null;
  return (
    <SectionCard title="Karma by Cluster">
      <BarList
        label="Karma by cluster"
        items={entries.map(([cluster, data]) => ({
          key: cluster,
          label: <span className="capitalize">{cluster}</span>,
          detail: plural(data.member_count, "member"),
          value: data.total_karma,
        }))}
      />
    </SectionCard>
  );
}
