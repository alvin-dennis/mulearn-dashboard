import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import type { UserProfile } from "@/features/profile";

interface AccountIdentityProps {
  /** Left out while loading. */
  profile?: UserProfile;
  /** Adds the level after the muid. */
  hasLevel?: boolean;
}

/** Whose settings these are: photo, name and muid. */
export function AccountIdentity({ profile, hasLevel }: AccountIdentityProps) {
  if (!profile) {
    return (
      <div className="flex items-center gap-4">
        <Skeleton className="size-20 shrink-0 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    );
  }

  const details = [profile.muid, hasLevel && profile.level].filter(Boolean);

  return (
    <div className="flex min-w-0 items-center gap-4">
      <Avatar className="size-20 border-2 border-brand-blue/20">
        <AvatarImage src={profile.profile_pic ?? undefined} alt="" />
        <AvatarFallback className="bg-brand-blue font-display text-3xl font-bold text-on-brand">
          {profile.full_name.charAt(0) || "?"}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="font-display text-2xl font-bold leading-tight wrap-anywhere">
          {profile.full_name}
        </p>
        <p className="mt-1 text-sm text-muted-foreground wrap-anywhere">
          {details.join(" · ")}
        </p>
      </div>
    </div>
  );
}
