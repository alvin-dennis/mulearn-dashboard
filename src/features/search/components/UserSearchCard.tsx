"use client";

import { Zap } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { RemoteImage } from "@/components/ui/remote-image";
import type { UserSearchResult } from "../schemas";

interface UserSearchCardProps {
  user: UserSearchResult;
}

const MAX_GROUPS = 3;

export function UserSearchCard({ user }: UserSearchCardProps) {
  const uniqueIgs = Array.from(new Set(user.interest_groups || []));
  const hiddenCount = uniqueIgs.length - MAX_GROUPS;

  return (
    <article className="relative flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-colors focus-within:border-brand-blue hover:border-brand-blue/50">
      <div className="flex items-center gap-3">
        <RemoteImage
          src={user.profile_pic}
          alt=""
          width={48}
          height={48}
          className="size-12 shrink-0 rounded-full object-cover"
          fallback={
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted text-base font-semibold text-muted-foreground"
            >
              {user.full_name.charAt(0).toUpperCase()}
            </span>
          }
        />
        <div className="min-w-0">
          <h2 className="text-base font-semibold leading-snug text-foreground wrap-anywhere">
            <Link
              href={`/profile/${user.muid}`}
              prefetch={false}
              className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
            >
              {user.full_name}
            </Link>
          </h2>
          <p className="truncate text-sm leading-snug text-muted-foreground">
            {user.muid}
          </p>
        </div>
      </div>

      {uniqueIgs.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {uniqueIgs.slice(0, MAX_GROUPS).map((ig) => (
            <Badge key={ig} variant="secondary">
              {ig}
            </Badge>
          ))}
          {hiddenCount > 0 && (
            <Badge variant="secondary">
              +{hiddenCount}
              <span className="sr-only"> more interest groups</span>
            </Badge>
          )}
        </div>
      )}

      <div className="mt-auto flex items-center gap-1.5 text-sm font-medium text-foreground">
        <Zap className="size-4 text-warning" aria-hidden="true" />
        {user.karma.toLocaleString()} karma
      </div>
    </article>
  );
}
