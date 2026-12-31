"use client";

import { ImageIcon, Rocket } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ImageUpload } from "@/components/ui/image-upload";
import { QueryErrorState } from "@/components/ui/query-error-state";
import { RemoteImage } from "@/components/ui/remote-image";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import type { InterestGroupDetail } from "@/features/interest-groups/schemas";
import { CardPager, useCardPages } from "@/features/shared";
import {
  IG_COVER_IMAGE_ASPECT,
  IG_ICON_IMAGE_ASPECT,
  IG_IMAGE_MAX_MB,
} from "../../constants/ig-images.constants";
import { useCommunityPartners } from "../../hooks/use-community-partners";
import { useEditInterestGroup } from "../../hooks/use-edit-interest-group";
import { useImpactProjects } from "../../hooks/use-impact-projects";
import type { CommunityPartner } from "../../schemas/community-partner.schema";
import { ImpactProjectsSection } from "../impact-projects/impact-projects-section";
import { PartnerFormDialog } from "./partner-form-dialog";

const IMAGES = {
  cover: { label: "Cover image", hint: "Wide, 16:9" },
  icon: { label: "Icon image", hint: "Square" },
} as const;

/** Cover and icon image, each replaced on its own. */
export function GroupImages({ group }: { group: InterestGroupDetail }) {
  const [editing, setEditing] = useState<keyof typeof IMAGES | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const {
    uploadCoverImage,
    uploadIconImage,
    isUploadingCoverImage,
    isUploadingIconImage,
  } = useEditInterestGroup();
  const isUploading = isUploadingCoverImage || isUploadingIconImage;
  const urls = { cover: group.cover_image, icon: group.icon_image };

  const close = () => {
    setEditing(null);
    setFile(null);
  };

  const save = async () => {
    if (!file || !editing) return;
    const upload = editing === "cover" ? uploadCoverImage : uploadIconImage;
    try {
      await upload(group.id, file);
      close();
    } catch {
      // The hook already shows the error; keep the dialog open to retry.
    }
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {(["cover", "icon"] as const).map((kind) => (
        <div
          key={kind}
          className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-brand-blue/60 bg-brand-blue/5 p-3"
        >
          <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-blue/10 text-brand-blue">
            <RemoteImage
              src={urls[kind]}
              alt=""
              width={56}
              height={56}
              className="size-full object-cover"
              fallback={<ImageIcon className="size-5" aria-hidden="true" />}
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{IMAGES[kind].label}</p>
            <p className="text-xs text-muted-foreground">{IMAGES[kind].hint}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setEditing(kind)}
          >
            Replace<span className="sr-only"> {IMAGES[kind].label}</span>
          </Button>
        </div>
      ))}

      <Dialog open={editing !== null} onOpenChange={(open) => !open && close()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              Replace {editing && IMAGES[editing].label.toLowerCase()}
            </DialogTitle>
            <DialogDescription>
              Learners see the new image as soon as you save it.
            </DialogDescription>
          </DialogHeader>
          {editing && (
            <ImageUpload
              value={file}
              onChange={setFile}
              currentUrl={urls[editing]}
              maxSizeMB={IG_IMAGE_MAX_MB}
              aspectRatio={
                editing === "cover"
                  ? IG_COVER_IMAGE_ASPECT
                  : IG_ICON_IMAGE_ASPECT
              }
              cropShape={editing === "icon" ? "round" : "rect"}
            />
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!file || isUploading}
              onClick={save}
            >
              {isUploading ? "Saving…" : "Save image"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function ImpactProjectsCard({ groupId }: { groupId: string }) {
  const [isManaging, setIsManaging] = useState(false);
  const { data: projects, error, refetch } = useImpactProjects(groupId);

  return (
    <Card id="projects" className="scroll-mt-20 gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Impact projects</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {projects ? (
          projects.length > 0 ? (
            <ul className="grid grid-cols-3 gap-3">
              {projects.slice(0, 3).map((project) => (
                <li
                  key={project.id}
                  className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-brand-blue/10 text-brand-blue"
                >
                  <RemoteImage
                    src={project.image}
                    alt={project.title}
                    width={120}
                    height={120}
                    className="size-full object-cover"
                    fallback={
                      <span className="flex flex-col items-center gap-1 p-2 text-center">
                        <Rocket className="size-5" aria-hidden="true" />
                        <span className="line-clamp-2 text-xs font-medium">
                          {project.title}
                        </span>
                      </span>
                    }
                  />
                </li>
              ))}
            </ul>
          ) : (
            <StateDisplay
              variant="no-results"
              size="sm"
              className="py-2"
              title="No impact projects yet"
              description="Showcase what this community has built."
            />
          )
        ) : error ? (
          <QueryErrorState
            title="Couldn't load impact projects"
            error={error}
            onRetry={() => refetch()}
          />
        ) : (
          <div className="grid grid-cols-3 gap-3" aria-busy="true">
            {["a", "b", "c"].map((key) => (
              <Skeleton key={key} className="aspect-square rounded-2xl" />
            ))}
          </div>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsManaging(true)}
        >
          {projects?.length ? `Manage all ${projects.length}` : "Add project"}
        </Button>
      </CardContent>

      <Sheet open={isManaging} onOpenChange={setIsManaging}>
        <SheetContent className="w-full gap-0 overflow-y-auto p-0 sm:max-w-xl">
          <SheetHeader className="border-b border-border py-5 pr-14 pl-6">
            <SheetTitle className="text-lg">Impact projects</SheetTitle>
            <SheetDescription>
              What this community has built, shown on the group&apos;s page.
            </SheetDescription>
          </SheetHeader>
          <div className="p-6">
            <ImpactProjectsSection igId={groupId} canManage />
          </div>
        </SheetContent>
      </Sheet>
    </Card>
  );
}

export function PartnersCard({ groupId }: { groupId: string }) {
  const [editing, setEditing] = useState<CommunityPartner | "new" | null>(null);
  const { partners, isLoading, isError, refetch } =
    useCommunityPartners(groupId);
  const { visible, pager } = useCardPages(partners, 6);

  return (
    <Card id="partners" className="scroll-mt-20 gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Community partners</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="flex flex-wrap gap-2" aria-busy="true">
            <Skeleton className="h-9 w-32 rounded-full" />
            <Skeleton className="h-9 w-28 rounded-full" />
          </div>
        ) : isError ? (
          <QueryErrorState
            title="Couldn't load community partners"
            error={null}
            onRetry={() => refetch()}
          />
        ) : partners.length === 0 ? (
          <StateDisplay
            variant="no-results"
            size="sm"
            className="py-2"
            title="No community partners yet"
            description="Link the organisations this group works with."
          />
        ) : (
          <ul className="flex flex-wrap gap-2">
            {visible.map((partner) => (
              <li key={partner.id} className="max-w-full">
                <Button
                  type="button"
                  variant="plain"
                  className="h-auto max-w-full gap-2 px-2 py-1 text-foreground"
                  onClick={() => setEditing(partner)}
                >
                  <span className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-brand-blue/10 text-xs font-bold text-brand-blue">
                    <RemoteImage
                      src={partner.logo_key}
                      alt=""
                      width={28}
                      height={28}
                      className="size-full object-contain"
                      fallback={partner.name.charAt(0).toUpperCase()}
                    />
                  </span>
                  <span className="truncate">{partner.name}</span>
                  <span className="sr-only">, edit partner</span>
                </Button>
              </li>
            ))}
          </ul>
        )}
        <CardPager {...pager} label="partners" />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setEditing("new")}
        >
          New Partner
        </Button>
      </CardContent>

      {editing && (
        <PartnerFormDialog
          groupId={groupId}
          partner={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </Card>
  );
}
