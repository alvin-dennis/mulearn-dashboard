/**
 * Profile Settings Component
 *
 * 📍 src/features/profile/components/profile-settings.tsx
 *
 * Toggle switches for profile visibility and work preferences.
 */

"use client";

import { Briefcase, Globe, Handshake } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  useTogglePublicProfile,
  useUpdatePreferences,
  useUserPreferences,
} from "../hooks";

interface ProfileSettingsProps {
  isPublic: boolean | null;
}

export function ProfileSettings({ isPublic }: ProfileSettingsProps) {
  const baseId = useId();
  const {
    data: preferences,
    isLoading: isLoadingPrefs,
    isError: prefsFailed,
    refetch: refetchPrefs,
  } = useUserPreferences();
  const togglePublic = useTogglePublicProfile();
  const updatePreferences = useUpdatePreferences();

  const settings = [
    {
      id: "public",
      icon: Globe,
      label: "Public Profile",
      description: "Allow others to view your profile",
      checked: isPublic ?? false,
      onChange: (checked: boolean) => togglePublic.mutate(checked),
      isPending: togglePublic.isPending,
      usesPreferences: false,
    },
    {
      id: "work",
      icon: Briefcase,
      label: "Open to Work",
      description: "Show recruiters you're looking for opportunities",
      checked: preferences?.interested_in_work ?? false,
      onChange: (checked: boolean) =>
        updatePreferences.mutate({ interested_in_work: checked }),
      isPending: updatePreferences.isPending,
      usesPreferences: true,
    },
    {
      id: "gigs",
      icon: Handshake,
      label: "Open to Gigs",
      description: "Available for freelance work and gigs",
      checked: preferences?.interested_in_gig_work ?? false,
      onChange: (checked: boolean) =>
        updatePreferences.mutate({ interested_in_gig_work: checked }),
      isPending: updatePreferences.isPending,
      usesPreferences: true,
    },
  ];

  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold text-foreground">
        Profile Settings
      </h2>
      <ul className="divide-y divide-border">
        {settings.map((setting) => {
          const titleId = `${baseId}-${setting.id}-title`;
          const descriptionId = `${baseId}-${setting.id}-description`;
          return (
            <li key={setting.id} className="flex items-center gap-3 py-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                <setting.icon className="size-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p id={titleId} className="text-sm font-medium text-foreground">
                  {setting.label}
                </p>
                <p id={descriptionId} className="text-xs text-muted-foreground">
                  {setting.description}
                </p>
              </div>
              {setting.usesPreferences && isLoadingPrefs ? (
                <Skeleton className="h-6 w-10 rounded-full" />
              ) : (
                // The label is the padding, so the tap area is 44px tall.
                // biome-ignore lint/a11y/noLabelWithoutControl: the Switch inside is a button, which a label can activate
                <label className="-my-1 flex min-h-11 cursor-pointer items-center">
                  <Switch
                    checked={setting.checked}
                    onCheckedChange={setting.onChange}
                    disabled={
                      setting.isPending ||
                      (setting.usesPreferences && prefsFailed)
                    }
                    aria-labelledby={titleId}
                    aria-describedby={descriptionId}
                  />
                </label>
              )}
            </li>
          );
        })}
      </ul>
      {prefsFailed && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-2 text-xs text-destructive"
        >
          Couldn't load your work preferences.
          <Button variant="outline" size="sm" onClick={() => refetchPrefs()}>
            Retry
          </Button>
        </div>
      )}
    </div>
  );
}
