"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RemoteImage } from "@/components/ui/remote-image";
import { Textarea } from "@/components/ui/textarea";
import { useCommunityPartners } from "../../hooks/use-community-partners";
import type { CommunityPartner } from "../../schemas/community-partner.schema";

const LINK_FIELDS = [
  { name: "linkedin", label: "LinkedIn URL" },
  { name: "github", label: "GitHub URL" },
  { name: "instagram", label: "Instagram URL" },
] as const;

function getWebsiteError(website: string): string {
  if (!website.trim()) return "Website URL is required";
  try {
    new URL(website.trim());
    return "";
  } catch {
    return "Please enter a valid URL";
  }
}

interface PartnerFormDialogProps {
  groupId: string;
  /** Null for a new partner. */
  partner: CommunityPartner | null;
  onClose: () => void;
}

/** Mount it only while it is open. */
export function PartnerFormDialog({
  groupId,
  partner,
  onClose,
}: PartnerFormDialogProps) {
  const {
    createPartner,
    updatePartner,
    deletePartner,
    isCreating,
    isUpdating,
    isDeleting,
  } = useCommunityPartners(groupId);
  const [values, setValues] = useState({
    name: partner?.name ?? "",
    website: partner?.website ?? "",
    logo_key: partner?.logo_key ?? "",
    description: partner?.description ?? "",
    linkedin: partner?.linkedin ?? "",
    github: partner?.github ?? "",
    instagram: partner?.instagram ?? "",
  });
  const [websiteError, setWebsiteError] = useState("");
  const [isRemoving, setIsRemoving] = useState(false);
  const isSaving = isCreating || isUpdating;

  const set = (change: Partial<typeof values>) =>
    setValues((current) => ({ ...current, ...change }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const error = getWebsiteError(values.website);
    setWebsiteError(error);
    if (error) return;
    try {
      if (partner) {
        await updatePartner({ id: partner.id, data: values });
      } else {
        await createPartner({
          name: values.name.trim(),
          website: values.website.trim(),
          logo_key: values.logo_key || null,
          description: values.description || null,
          linkedin: values.linkedin || null,
          github: values.github || null,
          instagram: values.instagram || null,
        });
      }
      onClose();
    } catch {
      // The hook already shows the error; keep the form open to retry.
    }
  };

  const handleRemove = async () => {
    if (!partner) return;
    try {
      await deletePartner(partner.id);
      onClose();
    } catch {
      // The hook already shows the error.
    }
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {partner ? "Edit Partner" : "New Partner"}
            </DialogTitle>
            <DialogDescription>
              Partners show on the group&apos;s page with a link to their site.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-4 rounded-2xl border-2 border-dashed border-brand-blue/60 bg-brand-blue/5 p-4">
              <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-blue/10 text-lg font-bold text-brand-blue">
                <RemoteImage
                  src={values.logo_key || null}
                  alt=""
                  width={56}
                  height={56}
                  className="size-full object-contain"
                  fallback={values.name.charAt(0).toUpperCase() || "?"}
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <Label htmlFor="partner-logo">Logo URL</Label>
                <Input
                  id="partner-logo"
                  value={values.logo_key}
                  placeholder="https://..."
                  onChange={(event) => set({ logo_key: event.target.value })}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="partner-name">Name *</Label>
                <Input
                  id="partner-name"
                  value={values.name}
                  onChange={(event) => set({ name: event.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="partner-website">Website URL *</Label>
                <Input
                  id="partner-website"
                  value={values.website}
                  placeholder="https://..."
                  aria-invalid={Boolean(websiteError)}
                  aria-describedby={
                    websiteError ? "partner-website-error" : undefined
                  }
                  onChange={(event) => {
                    set({ website: event.target.value });
                    setWebsiteError("");
                  }}
                />
                {websiteError && (
                  <p
                    id="partner-website-error"
                    className="text-xs text-destructive"
                  >
                    {websiteError}
                  </p>
                )}
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="partner-description">Description</Label>
                <Textarea
                  id="partner-description"
                  value={values.description}
                  onChange={(event) => set({ description: event.target.value })}
                />
              </div>
              {LINK_FIELDS.map(({ name, label }) => (
                <div key={name} className="space-y-1.5">
                  <Label htmlFor={`partner-${name}`}>{label}</Label>
                  <Input
                    id={`partner-${name}`}
                    value={values[name]}
                    placeholder="https://..."
                    onChange={(event) => set({ [name]: event.target.value })}
                  />
                </div>
              ))}
            </div>
            <DialogFooter>
              {partner && (
                <Button
                  type="button"
                  variant="plain-destructive"
                  className="sm:mr-auto"
                  onClick={() => setIsRemoving(true)}
                >
                  Remove partner
                </Button>
              )}
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={!values.name.trim() || isSaving}>
                {isSaving
                  ? "Saving…"
                  : partner
                    ? "Save partner"
                    : "Add Partner"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={isRemoving}
        onOpenChange={setIsRemoving}
        title={`Remove ${partner?.name ?? "this partner"}?`}
        description="The partner is deleted and no longer shows on the group's page."
        variant="destructive"
        confirmLabel="Remove"
        isPending={isDeleting}
        onConfirm={handleRemove}
      />
    </>
  );
}
