import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MarkdownRenderer } from "@/components/ui/markdown-renderer";
import { IGIcon } from "@/features/interest-groups";
import { getClusterStyle } from "@/features/interest-groups/lib/cluster";
import type { InterestGroupDetail } from "@/features/interest-groups/schemas";
import { cn } from "@/lib/utils";
import type { GroupDraft } from "../../lib/group-draft";

interface PreviewCardProps {
  group: InterestGroupDetail;
  draft: GroupDraft;
  /** Left out while impact projects are hidden. */
  projectCount?: number;
}

/** How the group looks to learners, updated while the lead types. */
export function PreviewCard({ group, draft, projectCount }: PreviewCardProps) {
  const cluster = getClusterStyle(draft.category);

  return (
    <Card className="gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Learners see</CardTitle>
        <CardDescription>Live preview</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <IGIcon
            src={group.icon_image ?? group.icon}
            size={72}
            className={cn("rounded-full border-0", cluster?.chipClass)}
          />
          <div className="min-w-0">
            <p className="font-display text-xl font-bold leading-tight wrap-anywhere">
              {draft.name}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              {draft.category && (
                <Badge variant="secondary" className={cluster?.chipClass}>
                  {cluster?.label ?? draft.category}
                </Badge>
              )}
              {group.members != null && (
                <span>{group.members.toLocaleString()} members</span>
              )}
            </div>
          </div>
        </div>
        {draft.about && (
          <div className="max-h-24 overflow-hidden mask-b-from-60%">
            <MarkdownRenderer content={draft.about} className="text-sm" />
          </div>
        )}
        <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Office hours</dt>
            <dd className="font-semibold wrap-anywhere">
              {draft.officeHours || "Not set"}
            </dd>
          </div>
          {projectCount !== undefined && (
            <div>
              <dt className="text-xs text-muted-foreground">Projects</dt>
              <dd className="font-semibold">{projectCount}</dd>
            </div>
          )}
        </dl>
      </CardContent>
    </Card>
  );
}
