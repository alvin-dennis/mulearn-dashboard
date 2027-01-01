"use client";

import { BookOpen, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type MouseEvent, type ReactNode, useState } from "react";
import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MarkdownEditor } from "@/components/ui/markdown-editor";
import { PageHeader } from "@/components/ui/page-header";
import { RemoteImage } from "@/components/ui/remote-image";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TagInput } from "@/components/ui/tag-input";
import { getClusterStyle } from "@/features/interest-groups/lib/cluster";
import type { InterestGroupDetail } from "@/features/interest-groups/schemas";
import { CardPager, useCardPages } from "@/features/shared";
import { usePermissions } from "@/hooks/use-permissions";
import { ADMIN_ROLES } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";
import { useCommunityPartners } from "../../hooks/use-community-partners";
import { useImpactProjects } from "../../hooks/use-impact-projects";
import { useInterestGroupsAdmin } from "../../hooks/use-manage-ig";
import {
  type BlogEntry,
  type GroupDraft,
  toDraft,
  toPayload,
} from "../../lib/group-draft";
import {
  FollowSection,
  OfficeHoursSection,
  type OfficeSession,
  QuickLinksSection,
} from "./details-sections";
import { EntryDialog } from "./entry-dialog";
import { GroupImages, ImpactProjectsCard, PartnersCard } from "./media-cards";
import { PeopleCard } from "./people-card";
import { PreviewCard } from "./preview-card";

const CATEGORIES = ["maker", "coder", "creative", "manager", "others"];

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

function Field({
  id,
  label,
  isLocked,
  error,
  children,
}: {
  id?: string;
  label: string;
  isLocked?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id}>
        {label}
        {isLocked && (
          <span className="inline-flex items-center gap-1 font-normal text-muted-foreground">
            (set by admins)
            <Lock className="size-3" aria-hidden="true" />
          </span>
        )}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

interface EditGroupPageProps {
  group: InterestGroupDetail;
  /** Images, partners and impact projects, hidden until uploads work. */
  showMedia: boolean;
  sessions: OfficeSession[];
  sessionsLoading: boolean;
  sessionsError: unknown;
  onRetrySessions: () => void;
}

export function EditGroupPage({
  group,
  showMedia,
  sessions,
  sessionsLoading,
  sessionsError,
  onRetrySessions,
}: EditGroupPageProps) {
  const router = useRouter();
  const { hasRole } = usePermissions();
  const { updateInterestGroup } = useInterestGroupsAdmin();
  const { partners } = useCommunityPartners(showMedia ? group.id : "");
  const { data: projects } = useImpactProjects(showMedia ? group.id : "");

  const [saved, setSaved] = useState(() => toDraft(group));
  const [draft, setDraft] = useState(saved);
  const [isSaving, setIsSaving] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogEntry | "new" | null>(
    null,
  );
  const [leaveTo, setLeaveTo] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState("basics");
  const { visible: visibleBlogs, pager: blogPager } = useCardPages(
    draft.topBlogs,
    5,
  );

  const isDirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const isLocked = !hasRole(ADMIN_ROLES);
  const change = (update: Partial<GroupDraft>) =>
    setDraft((current) => ({ ...current, ...update }));

  const errors = {
    name: draft.name ? "" : "Name is required",
    code: draft.code ? "" : "Code is required",
    category: draft.category ? "" : "Category is required",
  };

  const handleSave = async () => {
    if (errors.name || errors.code || errors.category) {
      setShowErrors(true);
      document.getElementById("basics")?.scrollIntoView();
      return;
    }
    setIsSaving(true);
    try {
      await updateInterestGroup(group.id, toPayload(draft, group));
      setSaved(draft);
    } catch {
      // The hook already shows the error; everything typed stays.
    } finally {
      setIsSaving(false);
    }
  };

  const goTo = (href: string) =>
    isDirty ? setLeaveTo(href) : router.push(href);
  const askBeforeLeaving = (href: string) => (event: MouseEvent) => {
    if (!isDirty) return;
    event.preventDefault();
    setLeaveTo(href);
  };

  const viewHref = `/dashboard/interest-groups/${group.id}`;
  const peopleCount =
    draft.leads.length +
    draft.mentors.length +
    draft.thinktank.length +
    draft.peopleToFollow.length;
  const sections = [
    { id: "basics", label: "Basics" },
    { id: "content", label: "Content" },
    { id: "people", label: `People (${peopleCount})` },
    ...(showMedia
      ? [
          { id: "partners", label: `Partners (${partners.length})` },
          {
            id: "projects",
            label: `Impact projects (${projects?.length ?? 0})`,
          },
        ]
      : []),
  ];
  const nextMeeting = sessions.find(
    ({ status, link }) => status !== "completed" && link,
  );

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <BackLink
          href="/dashboard/edit-ig"
          onClick={askBeforeLeaving("/dashboard/edit-ig")}
        >
          Interest groups
        </BackLink>
        <PageHeader
          title={group.name}
          description={[
            group.code,
            getClusterStyle(group.category ?? "")?.label ?? group.category,
            group.status && capitalize(group.status),
          ]
            .filter(Boolean)
            .join(" · ")}
          action={
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link href={viewHref} onClick={askBeforeLeaving(viewHref)}>
                  View page
                </Link>
              </Button>
              <Button
                type="button"
                onClick={handleSave}
                disabled={isSaving || !isDirty}
              >
                {isSaving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          }
        />
      </div>

      {group.cover_image && (
        <div className="relative h-32 overflow-hidden rounded-2xl bg-muted sm:h-52">
          <RemoteImage
            src={group.cover_image}
            alt=""
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1100px"
            className="object-cover"
          />
        </div>
      )}

      <nav
        aria-label="Page sections"
        className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-muted p-1"
      >
        {sections.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={activeSection === id ? "location" : undefined}
            onClick={() => setActiveSection(id)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
              activeSection === id
                ? "bg-brand-blue text-on-brand shadow"
                : "text-foreground/70 hover:text-foreground",
            )}
          >
            {label}
          </a>
        ))}
      </nav>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="min-w-0 space-y-4 lg:col-span-2">
          <Card
            id="basics"
            className="scroll-mt-20 gap-4 rounded-2xl shadow-none"
          >
            <CardHeader>
              <CardTitle>Basics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {showMedia && <GroupImages group={group} />}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  id="group-name"
                  label="Name"
                  isLocked={isLocked}
                  error={showErrors ? errors.name : ""}
                >
                  <Input
                    id="group-name"
                    value={draft.name}
                    disabled={isLocked}
                    onChange={(event) => change({ name: event.target.value })}
                  />
                </Field>
                <Field
                  id="group-code"
                  label="Code"
                  isLocked={isLocked}
                  error={showErrors ? errors.code : ""}
                >
                  <Input
                    id="group-code"
                    value={draft.code}
                    disabled={isLocked}
                    onChange={(event) => change({ code: event.target.value })}
                  />
                </Field>
                <Field
                  id="group-category"
                  label="Category"
                  isLocked={isLocked}
                  error={showErrors ? errors.category : ""}
                >
                  <Select
                    value={draft.category}
                    disabled={isLocked}
                    onValueChange={(category) => change({ category })}
                  >
                    <SelectTrigger id="group-category" className="w-full">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {/* Keeps an older category, such as hardware. */}
                      {[...new Set([...CATEGORIES, saved.category])]
                        .filter(Boolean)
                        .map((category) => (
                          <SelectItem key={category} value={category}>
                            {capitalize(category)}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field id="group-hours" label="Office hours">
                  <Input
                    id="group-hours"
                    value={draft.officeHours}
                    placeholder="e.g. Mon–Fri 6PM–8PM"
                    onChange={(event) =>
                      change({ officeHours: event.target.value })
                    }
                  />
                </Field>
              </div>
              <Field label="Description">
                <MarkdownEditor
                  value={draft.about}
                  onChange={(about) => change({ about })}
                  placeholder="Describe the interest group and its goals... (Markdown supported)"
                  rows={6}
                />
              </Field>
              <Field id="group-resource" label="Resource URL">
                <Input
                  id="group-resource"
                  value={draft.resource}
                  placeholder="Link to learning resources"
                  onChange={(event) => change({ resource: event.target.value })}
                />
              </Field>
            </CardContent>
          </Card>

          <Card
            id="content"
            className="scroll-mt-20 gap-4 rounded-2xl shadow-none"
          >
            <CardHeader>
              <CardTitle>Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Field label="Prerequisites">
                <TagInput
                  value={draft.prerequisites}
                  onChange={(prerequisites) => change({ prerequisites })}
                  placeholder="Add prerequisite and press Enter…"
                />
              </Field>
              <Field label="Career Opportunities">
                <TagInput
                  value={draft.careerOpportunities}
                  onChange={(careerOpportunities) =>
                    change({ careerOpportunities })
                  }
                  placeholder="Add career path and press Enter…"
                />
              </Field>
              {draft.topBlogs.length > 0 && (
                <ul className="divide-y divide-border rounded-2xl border border-border px-3">
                  {visibleBlogs.map((blog) => (
                    <li
                      key={blog.key}
                      className="flex flex-wrap items-center gap-3 py-3"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                        <BookOpen className="size-4" aria-hidden="true" />
                      </span>
                      <a
                        href={blog.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group min-w-0 flex-1 basis-40"
                      >
                        <span className="block text-sm font-semibold wrap-anywhere group-hover:text-brand-blue">
                          {blog.title || "Untitled"}
                          <span className="sr-only">, read article</span>
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {blog.url.replace(/^https?:\/\//, "")}
                        </span>
                      </a>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingBlog(blog)}
                        >
                          Edit<span className="sr-only"> {blog.title}</span>
                        </Button>
                        <Button
                          type="button"
                          variant="plain-destructive"
                          size="sm"
                          onClick={() =>
                            change({
                              topBlogs: draft.topBlogs.filter(
                                (item) => item !== blog,
                              ),
                            })
                          }
                        >
                          Remove<span className="sr-only"> {blog.title}</span>
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <CardPager {...blogPager} label="blogs" />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditingBlog("new")}
              >
                Add blog
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 space-y-4">
          <PreviewCard
            group={group}
            draft={draft}
            projectCount={showMedia ? (projects?.length ?? 0) : undefined}
          />
          <PeopleCard draft={draft} onChange={change} />
          {showMedia && (
            <>
              <ImpactProjectsCard groupId={group.id} />
              <PartnersCard groupId={group.id} />
            </>
          )}
        </div>
      </div>

      <OfficeHoursSection
        sessions={sessions}
        isLoading={sessionsLoading}
        error={sessionsError}
        onRetry={onRetrySessions}
      />
      <FollowSection
        draft={draft}
        onChange={change}
        onAddBlog={() => setEditingBlog("new")}
        onManageTasks={() =>
          goTo(`/dashboard/ig-tasks?ig_id=${encodeURIComponent(group.id)}`)
        }
      />
      <QuickLinksSection
        group={group}
        draft={draft}
        meetingLink={nextMeeting?.link}
      />

      {editingBlog && (
        <EntryDialog
          title={editingBlog === "new" ? "Add blog" : "Edit blog"}
          fields={[
            { name: "title", label: "Title", placeholder: "Blog title" },
            { name: "url", label: "Link", placeholder: "https://..." },
          ]}
          initial={editingBlog === "new" ? { title: "", url: "" } : editingBlog}
          onSave={({ title, url }) =>
            change({
              topBlogs:
                editingBlog === "new"
                  ? [
                      ...draft.topBlogs,
                      { key: crypto.randomUUID(), title, url },
                    ]
                  : draft.topBlogs.map((blog) =>
                      blog === editingBlog ? { ...blog, title, url } : blog,
                    ),
            })
          }
          onClose={() => setEditingBlog(null)}
        />
      )}

      <ConfirmDialog
        open={leaveTo !== null}
        onOpenChange={(open) => !open && setLeaveTo(null)}
        title="Discard changes?"
        description="Everything you changed on this page will be lost."
        variant="destructive"
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        onConfirm={() => leaveTo && router.push(leaveTo)}
      />
    </div>
  );
}
