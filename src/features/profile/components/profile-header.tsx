/**
 * Profile Header Component
 *
 * 📍 src/features/profile/components/profile-header.tsx
 *
 * The cover photo and its edit control. Name and details are in
 * ProfileIdentity, which overlaps the cover's bottom edge.
 */

"use client";

import { Loader2, PencilLine, Trash2 } from "lucide-react";
import Image from "next/image";
import { useId, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ImageCropDialog } from "@/components/ui/image-crop-dialog";
import { RemoteImage } from "@/components/ui/remote-image";
import { COVER_PIC_MAX_BYTES } from "../api";
import type { UserProfile } from "../schemas";

const DEFAULT_COVER_SRC = "/images/profile-banner.webp";
const PROFILE_COVER_ASPECT = 3 / 1;
/** Roughly matches the mobile banner's rendered ratio (h-32 @ ~360px wide). */
const PROFILE_COVER_MOBILE_PREVIEW_ASPECT = 360 / 128;

const COVER_BUTTON_CLASS =
  "absolute right-3 top-3 z-10 bg-background/90 text-foreground shadow-sm hover:bg-background hover:text-foreground";

interface ProfileHeaderProps {
  profile: UserProfile;
  isOwnProfile: boolean;
  /** Upload handler — receives validated File. Must throw on failure. */
  onUploadCover?: (file: File) => Promise<unknown>;
  /** Delete handler — must throw on failure. */
  onDeleteCover?: () => Promise<unknown>;
  /** True while a cover mutation is in flight (disables controls + shows spinner). */
  isCoverPending?: boolean;
}

export function ProfileHeader({
  profile,
  isOwnProfile,
  onUploadCover,
  onDeleteCover,
  isCoverPending = false,
}: ProfileHeaderProps) {
  const [coverError, setCoverError] = useState(false);
  const [coverVersion, setCoverVersion] = useState(0);
  const [confirmRemoveCover, setConfirmRemoveCover] = useState(false);
  const [cropSourceUrl, setCropSourceUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileInputId = useId();

  const coverSrc = useMemo(() => {
    if (!profile.cover_pic || coverError) return DEFAULT_COVER_SRC;
    return `${profile.cover_pic}?v=${coverVersion}`;
  }, [profile.cover_pic, coverError, coverVersion]);

  const hasCustomCover = Boolean(profile.cover_pic) && !coverError;
  const showCoverControls = isOwnProfile && Boolean(onUploadCover);

  const handlePickCover = () => {
    if (isCoverPending) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !onUploadCover) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file (PNG, JPG, GIF, or WebP).");
      return;
    }
    if (file.size > COVER_PIC_MAX_BYTES) {
      toast.error("Cover image must be under 5 MB.");
      return;
    }

    setCropSourceUrl(URL.createObjectURL(file));
  };

  const closeCropDialog = () => {
    if (cropSourceUrl) URL.revokeObjectURL(cropSourceUrl);
    setCropSourceUrl(null);
  };

  const handleCropComplete = async (croppedFile: File) => {
    closeCropDialog();
    if (!onUploadCover) return;
    try {
      await onUploadCover(croppedFile);
      setCoverError(false);
      setCoverVersion((v) => v + 1);
    } catch {
      // Mutation hook surfaces the toast.
    }
  };

  const handleDeleteCover = async () => {
    if (!onDeleteCover || isCoverPending) return;
    try {
      await onDeleteCover();
      setCoverVersion((v) => v + 1);
      setConfirmRemoveCover(false);
    } catch {
      // Mutation hook surfaces the toast.
    }
  };

  const coverButtonIcon = isCoverPending ? (
    <Loader2 className="size-4 animate-spin" />
  ) : (
    <PencilLine className="size-4" />
  );

  return (
    <>
      <div className="relative h-40 w-full overflow-hidden rounded-3xl bg-muted sm:h-48 lg:h-54">
        <RemoteImage
          key={coverSrc}
          src={coverSrc}
          alt={hasCustomCover ? `${profile.full_name}'s cover photo` : ""}
          fill
          className="object-cover"
          priority
          onError={() => setCoverError(true)}
          sizes="100vw"
          fallback={
            <Image
              src={DEFAULT_COVER_SRC}
              alt=""
              fill
              className="object-cover"
              priority
              sizes="100vw"
            />
          }
        />

        {/* Cover edit control — own profile only */}
        {showCoverControls && (
          <>
            <input
              ref={fileInputRef}
              id={fileInputId}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
              aria-label="Upload cover photo"
              data-testid="cover-pic-input"
            />
            {hasCustomCover ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={isCoverPending}
                    className={COVER_BUTTON_CLASS}
                    data-testid="cover-pic-menu"
                  >
                    {coverButtonIcon}
                    Change cover
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <DropdownMenuItem
                    onSelect={handlePickCover}
                    data-testid="cover-pic-change"
                  >
                    <PencilLine className="mr-2 h-4 w-4" />
                    Upload a photo (max 5 MB)
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => setConfirmRemoveCover(true)}
                    className="text-destructive focus:text-destructive"
                    data-testid="cover-pic-remove"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Remove cover
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={handlePickCover}
                disabled={isCoverPending}
                className={COVER_BUTTON_CLASS}
                data-testid="cover-pic-add"
              >
                {coverButtonIcon}
                Change cover
              </Button>
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirmRemoveCover}
        onOpenChange={setConfirmRemoveCover}
        variant="destructive"
        title="Remove your cover photo?"
        description="Your profile goes back to the default banner. To use this photo again, upload it again."
        confirmLabel="Remove cover photo"
        isPending={isCoverPending}
        onConfirm={handleDeleteCover}
      />

      {cropSourceUrl ? (
        <ImageCropDialog
          open
          imageSrc={cropSourceUrl}
          aspect={PROFILE_COVER_ASPECT}
          previewAspect={PROFILE_COVER_MOBILE_PREVIEW_ASPECT}
          outputMaxSizeMB={COVER_PIC_MAX_BYTES / (1024 * 1024)}
          onCropComplete={handleCropComplete}
          onCancel={closeCropDialog}
        />
      ) : null}
    </>
  );
}
