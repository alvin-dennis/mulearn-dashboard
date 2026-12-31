/**
 * Profile Identity Component
 *
 * 📍 src/features/profile/components/profile-identity.tsx
 *
 * Who this is, in one card that rises over the cover: photo, name, muid,
 * campus, visibility, actions, roles and social links.
 */

"use client";

import {
  Building2,
  CalendarDays,
  Copy,
  Globe,
  Lock,
  Pencil,
  RefreshCw,
  Share2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { RemoteImage } from "@/components/ui/remote-image";
import type { UserProfile } from "../schemas";
import { RolesDisplay } from "./roles-display";
import { SocialsDisplay } from "./socials-display";

interface ProfileIdentityProps {
  profile: UserProfile;
  isOwnProfile: boolean;
  onEdit?: () => void;
  onShare?: () => void;
  onSwitchToMentor?: () => void;
}

export function ProfileIdentity({
  profile,
  isOwnProfile,
  onEdit,
  onShare,
  onSwitchToMentor,
}: ProfileIdentityProps) {
  const [imageError, setImageError] = useState(false);

  const handleCopyMuid = async () => {
    try {
      await navigator.clipboard.writeText(profile.muid);
      toast.success("muid copied to clipboard");
    } catch {
      toast.error("Couldn't copy the muid");
    }
  };

  const memberSince = profile.joined?.slice(0, 4) || "";
  const affiliation = profile.college_code || profile.company_name;
  const facts = [
    { icon: Building2, text: affiliation },
    { icon: CalendarDays, text: memberSince && `Member since ${memberSince}` },
    {
      icon: profile.is_public ? Globe : Lock,
      text: profile.is_public ? "Public profile" : "Private profile",
    },
  ].filter((fact) => fact.text);

  return (
    <section
      aria-label="About"
      className="rounded-2xl border border-border bg-card px-4 pb-5 sm:px-5"
    >
      <div className="mx-auto -mt-12 size-28 overflow-hidden rounded-full border-4 border-card bg-card">
        {/* imageError stays: the address changes every render, so
            RemoteImage alone would retry a broken photo each time. */}
        <RemoteImage
          src={
            profile.profile_pic && !imageError
              ? `${profile.profile_pic}?${Date.now()}`
              : null
          }
          alt={profile.full_name}
          width={112}
          height={112}
          className="h-full w-full object-cover"
          onError={() => setImageError(true)}
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-brand-blue font-display text-4xl font-bold text-on-brand">
              {profile.full_name?.charAt(0) || "?"}
            </div>
          }
        />
      </div>

      <div className="mt-3 text-center">
        <h1 className="line-clamp-2 text-2xl font-bold text-foreground wrap-anywhere">
          {profile.full_name}
        </h1>
        <button
          type="button"
          onClick={handleCopyMuid}
          aria-label={`Copy muid ${profile.muid}`}
          className="inline-flex min-h-9 max-w-full cursor-pointer items-center gap-1.5 rounded-full px-2 text-sm font-medium text-brand-blue outline-none hover:bg-brand-blue/10 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="wrap-anywhere">{profile.muid}</span>
          <Copy className="size-3.5 shrink-0" aria-hidden="true" />
        </button>
      </div>

      <ul className="my-4 space-y-2 border-y border-border py-4 text-sm text-foreground">
        {facts.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-2.5">
            <Icon
              className="size-4 shrink-0 text-brand-blue"
              aria-hidden="true"
            />
            <span className="min-w-0 wrap-anywhere">{text}</span>
          </li>
        ))}
      </ul>

      {(onShare || onEdit || onSwitchToMentor) && (
        <div className="mb-5 flex flex-wrap gap-2 [&>*]:flex-1">
          {onShare && (
            <Button type="button" variant="outline" onClick={onShare}>
              <Share2 className="size-4" />
              Share
            </Button>
          )}
          {onEdit && (
            <Button type="button" onClick={onEdit}>
              <Pencil className="size-4" />
              Edit Profile
            </Button>
          )}
          {onSwitchToMentor && (
            <Button type="button" variant="outline" onClick={onSwitchToMentor}>
              <RefreshCw className="size-4" />
              Mentor View
            </Button>
          )}
        </div>
      )}

      <div className="space-y-5">
        <RolesDisplay roles={profile.roles} />
        <SocialsDisplay isOwnProfile={isOwnProfile} muid={profile.muid} />
      </div>
    </section>
  );
}
