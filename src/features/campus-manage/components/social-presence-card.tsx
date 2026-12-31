"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDeleteSocialLink, useUpsertSocialLink } from "../hooks";
import {
  getSocialDisplayLabel,
  normalizeSocialUrl,
  SOCIAL_PLATFORMS,
  validateSocialUrl,
} from "../lib/social-links";
import type { SocialLink, SocialLinks } from "../types";

const ERROR_ID = "social-link-error";

export function SocialPresenceCard({ links }: { links?: SocialLinks }) {
  const upsertSocial = useUpsertSocialLink();
  const deleteSocial = useDeleteSocialLink();
  const [editing, setEditing] = useState<string | null>(null);
  const [value, setValue] = useState("");
  const [urlError, setUrlError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const getLink = (platform: string) =>
    links?.[platform] as SocialLink | undefined;
  const unusedPlatforms = SOCIAL_PLATFORMS.filter((p) => !getLink(p.id)?.url);
  const hasLinks = unusedPlatforms.length < SOCIAL_PLATFORMS.length;

  const startEditing = (platform: string) => {
    const url = getLink(platform)?.url ?? "";
    setEditing(platform);
    setValue(url);
    // An address saved before may not pass today's checks.
    setUrlError(validateSocialUrl(platform, url));
    setIsAdding(false);
  };

  const stopEditing = () => {
    setEditing(null);
    setUrlError(null);
  };

  const canSave = Boolean(value.trim()) && !urlError && !upsertSocial.isPending;

  const save = (platform: string) => {
    if (!canSave) return;
    upsertSocial.mutate(
      { platform, url: normalizeSocialUrl(platform, value) },
      { onSuccess: stopEditing },
    );
  };

  return (
    <Card className="gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Social Links</CardTitle>
        <CardDescription>
          {hasLinks
            ? "Your official links on the public page"
            : "Add your official links so people can find you from the public page."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="grid gap-3 empty:hidden sm:grid-cols-2 xl:grid-cols-3">
          {SOCIAL_PLATFORMS.map(({ id, label, icon: Icon }) => {
            const link = getLink(id);
            const isEditing = editing === id;
            if (!link && !isEditing) return null;
            return (
              <li
                key={id}
                className="flex min-w-0 items-start gap-3 rounded-2xl border p-3"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {isEditing ? (
                  <form
                    className="min-w-0 flex-1 space-y-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      save(id);
                    }}
                  >
                    <Input
                      autoFocus
                      value={value}
                      aria-label={`${label} link`}
                      aria-invalid={Boolean(urlError)}
                      aria-describedby={urlError ? ERROR_ID : undefined}
                      placeholder={
                        id === "website" || id === "other"
                          ? "Full URL (https://...)"
                          : "Username or full URL"
                      }
                      onChange={(e) => {
                        setValue(e.target.value);
                        setUrlError(validateSocialUrl(id, e.target.value));
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") stopEditing();
                      }}
                    />
                    {urlError && (
                      <p id={ERROR_ID} className="text-xs text-destructive">
                        {urlError}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <Button type="submit" size="sm" disabled={!canSave}>
                        {upsertSocial.isPending ? "Saving…" : "Save"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={stopEditing}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <a
                        href={link?.url}
                        target="_blank"
                        rel="noreferrer"
                        title={link?.url}
                        className="block truncate text-sm font-semibold text-foreground hover:text-brand-blue hover:underline"
                      >
                        {getSocialDisplayLabel(id, link?.url ?? "")}
                      </a>
                    </div>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Edit ${label}`}
                      onClick={() => startEditing(id)}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="plain-destructive"
                      aria-label={`Remove ${label}`}
                      disabled={deleteSocial.isPending}
                      onClick={() => link && deleteSocial.mutate(link.id)}
                    >
                      <Trash2 />
                    </Button>
                  </>
                )}
              </li>
            );
          })}
        </ul>

        {isAdding ? (
          <div className="flex flex-wrap gap-2">
            <Select onValueChange={startEditing}>
              <SelectTrigger className="w-full sm:w-56" aria-label="Platform">
                <SelectValue placeholder="Choose a platform" />
              </SelectTrigger>
              <SelectContent>
                {unusedPlatforms.map(({ id, label, icon: Icon }) => (
                  <SelectItem key={id} value={id}>
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => setIsAdding(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          unusedPlatforms.length > 0 && (
            <Button variant="outline" onClick={() => setIsAdding(true)}>
              <Plus /> Add Social Link
            </Button>
          )
        )}
      </CardContent>
    </Card>
  );
}
