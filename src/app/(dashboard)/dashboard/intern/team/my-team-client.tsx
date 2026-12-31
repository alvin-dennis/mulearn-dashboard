"use client";

import { Crown, Users } from "lucide-react";
import { useState } from "react";
import Pagination from "@/components/dashboard/table/pagination";
import { SearchBar } from "@/components/dashboard/table/SearchBar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { Spinner } from "@/components/ui/spinner";
import { InternPageHeader, useMyTeamMembers } from "@/features/intern";

const PER_PAGE = 10;

export function MyTeamPageClient() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, error, refetch } = useMyTeamMembers({
    page,
    perPage: PER_PAGE,
    search: search || undefined,
  });
  const members = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    <div className="w-full mx-auto space-y-4">
      <BackLink href="/dashboard/intern">Intern dashboard</BackLink>
      <InternPageHeader
        icon={Users}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {data?.team ? data.team.name : "My Team"}
            {data?.team && <Badge variant="outline">{data.team.code}</Badge>}
          </span>
        }
      >
        {pagination?.count !== undefined && (
          <p className="text-sm text-muted-foreground">
            {pagination.count} member{pagination.count === 1 ? "" : "s"}
          </p>
        )}
      </InternPageHeader>

      <SearchBar
        size="md"
        showButton={false}
        placeholder="Search by name or muid"
        onSearch={(text) => {
          setSearch(text);
          setPage(1);
        }}
        className="max-w-xl"
      />

      {isLoading ? (
        <div className="flex h-[40vh] items-center justify-center">
          <Spinner className="w-8 h-8 text-primary" />
        </div>
      ) : error ? (
        <QueryErrorState
          title="We couldn't load your team"
          error={error}
          onRetry={() => refetch()}
        />
      ) : members.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          {search
            ? "No one on your team matches this search."
            : "Your team has no members yet."}
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {members.map((m) => (
            <div
              key={m.muid}
              className="flex items-center gap-3 rounded-2xl border border-border/40 bg-card p-4"
            >
              <Avatar className="size-10">
                {m.profile_pic && (
                  <AvatarImage src={m.profile_pic} alt={m.full_name} />
                )}
                <AvatarFallback>
                  {m.full_name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-foreground truncate">
                  {m.full_name}
                </p>
                <p className="text-xs text-muted-foreground">{m.muid}</p>
              </div>
              {m.is_lead && (
                <Badge
                  variant="outline"
                  className="gap-1 text-warning border-warning/30"
                >
                  <Crown className="w-3 h-3" /> Lead
                </Badge>
              )}
            </div>
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={pagination.totalPages}
          perPage={PER_PAGE}
          totalCount={pagination.count}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
