"use client";

import { X } from "lucide-react";
import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
import { useDebounce } from "@/hooks/use-debounce";
import { type UserResult, useSearch } from "@/hooks/use-search";

const MIN_SEARCH_LENGTH = 2;

function getInitials(name: string): string {
  const parts = name.trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

interface UserPickerProps {
  label: string;
  user: UserResult | null;
  onUserChange: (user: UserResult | null) => void;
}

/** Finds one person by name or MUID, then shows who was picked. */
export function UserPicker({ label, user, onUserChange }: UserPickerProps) {
  const id = React.useId();
  const { query, results, isLoading, handleSearch, clearResults } = useSearch();
  const isWaitingToSearch = useDebounce(query, 300) !== query;
  const isTooShort = query.trim().length < MIN_SEARCH_LENGTH;

  if (user) {
    return (
      <div className="space-y-2">
        <p className="text-sm font-medium leading-none">{label}</p>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-3">
          <Avatar className="size-9 shrink-0">
            <AvatarImage src={user.profile_pic ?? undefined} alt="" />
            <AvatarFallback>{getInitials(user.full_name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {user.full_name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user.muid}
            </p>
          </div>
          <Button
            type="button"
            variant="plain"
            size="icon"
            className="size-8 shrink-0"
            aria-label={`Clear ${user.full_name}`}
            onClick={() => onUserChange(null)}
          >
            <X className="size-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Combobox
        id={id}
        className="h-11 rounded-full"
        placeholder="Search by name or muid"
        options={
          isTooShort
            ? []
            : results.map((result) => ({
                id: result.id,
                title: `${result.full_name} (${result.muid})`,
              }))
        }
        onSearchChange={handleSearch}
        loading={!isTooShort && (isLoading || isWaitingToSearch)}
        emptyText={
          isTooShort
            ? `Type at least ${MIN_SEARCH_LENGTH} characters`
            : "No one matches that search"
        }
        onValueChange={(userId) => {
          const picked = results.find((result) => result.id === userId);
          if (!picked) return;
          onUserChange(picked);
          clearResults();
        }}
      />
    </div>
  );
}
