"use client";

import Link from "next/link";
import { useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { type TTeamMember, useMyTeamMembers } from "@/features/intern";
import { PersonAvatar } from "@/features/shared";

const GRID = "grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring";
const SOFT_BLUE =
  "bg-brand-blue/10 text-brand-blue shadow-none hover:bg-brand-blue/10";

const profileHref = (member: TTeamMember) =>
  `/profile/${encodeURIComponent(member.muid)}`;

export function MyTeamPageClient() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(12);

  const { data, isLoading, error, refetch } = useMyTeamMembers({
    page,
    perPage,
    search: search || undefined,
  });
  const members = data?.data ?? [];
  const pagination = data?.pagination;
  const leads = members.filter((member) => member.is_lead);
  const others = members.filter((member) => !member.is_lead);
  // "Web" reads as "Web Team"; a name that already says so stays as it is.
  const teamName = data?.team?.name.replace(/\s+team$/i, "") || "My";

  const renderBody = () => {
    if (isLoading) return <TeamSkeleton />;
    if (!data) {
      return (
        <QueryErrorState
          title="We couldn't load your team"
          error={error}
          onRetry={() => refetch()}
        />
      );
    }
    if (!data.team) {
      return (
        <StateDisplay
          variant="no-results"
          title="You're not in a team yet"
          description="Your coordinator will add you."
        />
      );
    }
    if (members.length === 0) {
      return search ? (
        <StateDisplay
          variant="no-results"
          title="No one matches this search"
          description="Try another name or muid."
          action={
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
            >
              Clear search
            </Button>
          }
        />
      ) : (
        <StateDisplay
          variant="no-results"
          title="Your team has no members yet"
          description="People show up here once they're added."
        />
      );
    }
    return (
      <>
        {leads.map((lead) => (
          <Link
            key={lead.muid}
            href={profileHref(lead)}
            prefetch={false}
            className={`group flex w-fit max-w-full items-center gap-4 rounded-3xl pr-4 ${FOCUS}`}
          >
            <PersonAvatar
              name={lead.full_name}
              picture={lead.profile_pic}
              className="size-20 border-4 border-brand-blue/20"
              initialsClassName="text-xl"
            />
            <span className="min-w-0 space-y-1">
              <span className="block font-display text-xl font-bold text-foreground wrap-anywhere group-hover:text-brand-blue sm:text-2xl">
                {lead.full_name}
              </span>
              <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <span className="wrap-anywhere">{lead.muid}</span>
                <Badge className={SOFT_BLUE}>Lead</Badge>
              </span>
            </span>
          </Link>
        ))}
        {others.length > 0 && (
          <ul className={GRID}>
            {others.map((member) => (
              <li key={member.muid}>
                <Link
                  href={profileHref(member)}
                  prefetch={false}
                  className={`group flex h-full flex-col gap-2 rounded-2xl border border-border bg-card p-4 hover:border-brand-blue/50 ${FOCUS}`}
                >
                  <span className="flex items-center gap-3">
                    <PersonAvatar
                      name={member.full_name}
                      picture={member.profile_pic}
                      className="size-10"
                    />
                    <span className="min-w-0 font-semibold text-foreground wrap-anywhere group-hover:text-brand-blue">
                      {member.full_name}
                    </span>
                  </span>
                  <span className="text-sm text-muted-foreground wrap-anywhere">
                    {member.muid}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {pagination && (
          <Pagination
            currentPage={page}
            totalPages={pagination.totalPages}
            perPage={perPage}
            perPageOptions={[12, 24, 48]}
            totalCount={pagination.count}
            onPageChange={setPage}
            onPerPageChange={(size) => {
              setPerPage(size);
              setPage(1);
            }}
          />
        )}
      </>
    );
  };

  return (
    <div className="space-y-5">
      <BackLink href="/dashboard/intern" className="mb-2">
        Intern Overview
      </BackLink>
      <PageHeader
        title={
          <>
            {teamName} <span className="text-brand-blue">Team</span>
          </>
        }
        description={
          data?.team ? (
            <span className="flex flex-wrap items-center gap-2">
              <Badge className={SOFT_BLUE}>{data.team.code}</Badge>
              {pagination && (
                <span>
                  {pagination.count.toLocaleString()}{" "}
                  {pagination.count === 1 ? "member" : "members"}
                </span>
              )}
            </span>
          ) : (
            "The people you intern with"
          )
        }
      />
      {(isLoading || data?.team) && (
        <SearchBar
          size="md"
          showButton={false}
          placeholder="Search by name or muid"
          value={search}
          onSearch={(text) => {
            setSearch(text);
            setPage(1);
          }}
          className="w-full sm:max-w-xs"
        />
      )}
      {renderBody()}
    </div>
  );
}

function TeamSkeleton() {
  return (
    <>
      <div className="flex items-center gap-4">
        <Skeleton className="size-20 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-36" />
        </div>
      </div>
      <div className={GRID}>
        {Array.from({ length: 8 }, (_, index) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
            key={index}
            className="space-y-3 rounded-2xl border border-border bg-card p-4"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-full" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="h-4 w-32" />
          </div>
        ))}
      </div>
    </>
  );
}
