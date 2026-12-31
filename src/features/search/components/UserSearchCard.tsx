"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PersonAvatar } from "@/features/shared";
import type { UserSearchResult } from "../schemas";
import { SearchCard } from "./SearchCard";

interface UserSearchCardProps {
  user: UserSearchResult;
  /** Adds a Request button, for mentors. */
  onRequestSession?: () => void;
}

/** A learner or mentor in the search results. */
export function UserSearchCard({
  user,
  onRequestSession,
}: UserSearchCardProps) {
  return (
    <SearchCard
      media={
        <PersonAvatar
          name={user.full_name}
          picture={user.profile_pic}
          className="size-20"
          initialsClassName="text-2xl"
        />
      }
      title={user.full_name}
      subtitle={user.muid}
      label="Interest groups"
      noChips="No interest groups yet"
      chips={user.interest_groups}
      karma={user.karma}
      actions={
        <>
          <Button asChild variant="outline" size="sm">
            <Link href={`/profile/${user.muid}`} prefetch={false}>
              View profile<span className="sr-only"> of {user.full_name}</span>
            </Link>
          </Button>
          {onRequestSession && (
            <Button type="button" size="sm" onClick={onRequestSession}>
              Request<span className="sr-only"> a session</span>
            </Button>
          )}
        </>
      }
    />
  );
}
