"use client";

import { ImagePlus } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RemoteImage } from "@/components/ui/remote-image";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useImpactProjectMutations } from "../../hooks/use-impact-project-mutations";
import type { ImpactProject, ImpactProjectLink } from "../../schemas";
import { ImpactProjectLinksEditor } from "./impact-project-links-editor";
import {
  ImpactProjectTeamPicker,
  type TeamMemberEntry,
} from "./impact-project-team-picker";

const MAX_IMAGE_MB = 5;
const MIN_DESCRIPTION_LENGTH = 50;
const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
];

interface ImpactProjectFormDialogProps {
  igId: string;
  isOpen: boolean;
  onClose: () => void;
  project?: ImpactProject | null;
}

export function ImpactProjectFormDialog({
  igId,
  isOpen,
  onClose,
  project,
}: ImpactProjectFormDialogProps) {
  const {
    createImpactProject,
    updateImpactProject,
    uploadImpactProjectImage,
    isCreating,
    isUpdating,
    isUploadingImage,
  } = useImpactProjectMutations(igId);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [team, setTeam] = useState<TeamMemberEntry[]>([]);
  const [links, setLinks] = useState<ImpactProjectLink[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setIsDirty(false);
    setImageFile(null);
    setImageError(null);
    setTitle(project?.title ?? "");
    setDescription(project?.description ?? "");
    setTeam(project?.team ?? []);
    setLinks(project?.links ?? []);
    setImagePreview(project?.image ?? null);
  }, [isOpen, project]);

  useEffect(() => {
    if (!imageFile) return;
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const isSubmitting = isCreating || isUpdating || isUploadingImage;
  const descriptionLength = description.trim().length;
  const isValid =
    title.trim().length > 0 && descriptionLength >= MIN_DESCRIPTION_LENGTH;

  const markDirty =
    <T,>(setter: (v: T) => void) =>
    (v: T) => {
      setIsDirty(true);
      setter(v);
    };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError("Expected an image file (png, jpg, webp).");
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setImageError(`Image must be under ${MAX_IMAGE_MB} MB.`);
      return;
    }
    setImageError(null);
    setIsDirty(true);
    setImageFile(file);
  };

  const requestClose = () => {
    if (isDirty) {
      setConfirmCloseOpen(true);
      return;
    }
    onClose();
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    // The sheet can sit inside another form's React tree.
    event.stopPropagation();
    if (!isValid || isSubmitting) return;

    const payload = {
      title,
      description,
      team: team.map(({ muid, is_lead }) => ({ muid, is_lead })),
      links,
    };

    let projectId = project?.id;
    try {
      if (project) {
        await updateImpactProject(project.id, payload);
      } else {
        const created = await createImpactProject(payload);
        projectId = created.id;
      }
    } catch {
      // Error surfaced via mutation onError toast
      return;
    }

    if (imageFile && projectId) {
      try {
        await uploadImpactProjectImage(projectId, imageFile);
      } catch {
        // Error surfaced via mutation onError toast; project already saved
      }
    }
    onClose();
  };

  return (
    <>
      <Sheet open={isOpen} onOpenChange={(next) => !next && requestClose()}>
        <SheetContent className="w-full gap-0 p-0 sm:max-w-xl">
          <SheetHeader className="shrink-0 border-b border-border py-5 pr-14 pl-6">
            <SheetTitle className="text-lg">
              {project ? "Edit impact project" : "Add impact project"}
            </SheetTitle>
            <SheetDescription>
              Shown on the group&apos;s page for learners.
            </SheetDescription>
          </SheetHeader>

          <form
            id="impact-project-form"
            onSubmit={handleSubmit}
            className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5"
          >
            <div className="flex items-center gap-4 rounded-2xl border-2 border-dashed border-brand-blue/60 bg-brand-blue/5 p-4">
              <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-blue/10 text-brand-blue">
                <RemoteImage
                  src={imagePreview}
                  alt=""
                  width={56}
                  height={56}
                  className="size-full object-cover"
                  fallback={<ImagePlus className="size-5" aria-hidden="true" />}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">Project image</p>
                <p className="text-xs text-muted-foreground">
                  PNG, JPG or WebP under {MAX_IMAGE_MB} MB
                </p>
                {imageError && (
                  <p role="alert" className="text-xs text-destructive">
                    {imageError}
                  </p>
                )}
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                {imagePreview ? "Replace" : "Upload"}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                aria-label="Project image"
                onChange={handleFileChange}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="project-title">Title *</Label>
              <Input
                id="project-title"
                value={title}
                onChange={(e) => markDirty(setTitle)(e.target.value)}
                placeholder="e.g. Community LMS"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="project-description">Description *</Label>
              <Textarea
                id="project-description"
                value={description}
                onChange={(e) => markDirty(setDescription)(e.target.value)}
                placeholder="What does this project do?"
                rows={5}
                aria-describedby="project-description-count"
              />
              <p
                id="project-description-count"
                className={cn(
                  "text-xs",
                  descriptionLength < MIN_DESCRIPTION_LENGTH
                    ? "text-muted-foreground"
                    : "text-success",
                )}
              >
                {descriptionLength}/{MIN_DESCRIPTION_LENGTH} characters minimum
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-sm font-medium">Team members</p>
              <p className="text-xs text-muted-foreground">
                Search and add members. Toggle lead for anyone leading this
                project.
              </p>
              <ImpactProjectTeamPicker
                value={team}
                onChange={markDirty(setTeam)}
              />
            </div>

            <ImpactProjectLinksEditor
              value={links}
              onChange={markDirty(setLinks)}
            />
          </form>

          <div className="flex shrink-0 justify-end gap-2 border-t border-border px-6 py-4">
            <Button type="button" variant="outline" onClick={requestClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="impact-project-form"
              disabled={!isValid || isSubmitting}
            >
              {isSubmitting ? "Saving…" : "Save project"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={confirmCloseOpen}
        onOpenChange={setConfirmCloseOpen}
        title={project ? "Discard changes?" : "Discard new project?"}
        description="Everything you typed will be lost."
        variant="destructive"
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        onConfirm={() => {
          setConfirmCloseOpen(false);
          onClose();
        }}
      />
    </>
  );
}
