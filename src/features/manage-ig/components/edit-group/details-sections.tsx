"use client";

import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { RowActionButton } from "@/components/dashboard/table/row-action-button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buildSocialLinks } from "@/features/interest-groups/components/person-card";
import type { InterestGroupDetail } from "@/features/interest-groups/schemas";
import { CardPager, useCardPages } from "@/features/shared";
import type { useOfficeHoursList } from "@/features/weekly-twitches";
import { ContentStatusBadge } from "@/features/weekly-twitches/components/content-status-badge";
import { formatShortDate } from "@/lib/datetime";
import type { FollowEntry, GroupDraft } from "../../lib/group-draft";
import { EntryDialog } from "./entry-dialog";
import { PagedTable } from "./paged-table";

export type OfficeSession = NonNullable<
  ReturnType<typeof useOfficeHoursList>["data"]
>["data"][number];

const openLink = (url: string) =>
  window.open(url, "_blank", "noopener,noreferrer");

export function OfficeHoursSection({
  sessions,
  isLoading,
  error,
  onRetry,
}: {
  sessions: OfficeSession[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
}) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Office Hours Sessions</h2>
        <Button asChild variant="link" size="sm">
          <Link href="/dashboard/weekly-twitches">View All Office Hours</Link>
        </Button>
      </div>
      <PagedTable
        rows={sessions.map(({ id, title, date, status }) => ({
          id,
          title,
          date,
          status,
        }))}
        columns={[
          { column: "title", Label: "Session" },
          { column: "date", Label: "Date" },
          { column: "status", Label: "Status" },
        ]}
        isLoading={isLoading}
        error={error}
        onRetry={onRetry}
        emptyMessage="No office hours sessions yet."
        customCellRender={(column, row) => {
          const session = sessions.find(({ id }) => id === row.id);
          if (!session) return null;
          if (column === "date") {
            return (
              <span>
                {[formatShortDate(session.date), session.time]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            );
          }
          if (column === "status") {
            return <ContentStatusBadge status={session.status} />;
          }
          return (
            <span className="font-semibold wrap-anywhere">{session.title}</span>
          );
        }}
        customActionRender={(row) => {
          const link = sessions.find(({ id }) => id === row.id)?.link;
          return link ? (
            <RowActionButton
              icon={ExternalLink}
              label="Join meeting"
              onClick={() => openLink(link)}
            />
          ) : null;
        }}
      />
    </section>
  );
}

const EMPTY_FOLLOW = { name: "", designation: "", twitter: "" };

interface FollowSectionProps {
  draft: GroupDraft;
  onChange: (change: Partial<GroupDraft>) => void;
  onAddBlog: () => void;
  onManageTasks: () => void;
}

export function FollowSection({
  draft,
  onChange,
  onAddBlog,
  onManageTasks,
}: FollowSectionProps) {
  const [editing, setEditing] = useState<FollowEntry | "new" | null>(null);
  const people = draft.peopleToFollow;

  const save = (values: typeof EMPTY_FOLLOW) =>
    onChange({
      peopleToFollow:
        editing === "new"
          ? [...people, { key: crypto.randomUUID(), ...values }]
          : people.map((person) =>
              person === editing ? { ...person, ...values } : person,
            ),
    });

  return (
    <Card className="gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Top Blogs and People to Follow</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <PagedTable
          rows={people.map(({ key, name, designation, twitter }) => ({
            id: key,
            name,
            designation,
            twitter,
          }))}
          columns={[
            { column: "name", Label: "Name" },
            { column: "designation", Label: "Designation" },
            { column: "twitter", Label: "Links" },
          ]}
          emptyMessage="No people added yet."
          customCellRender={(column, row) => {
            if (column === "name") {
              return (
                <span className="font-semibold wrap-anywhere">{row.name}</span>
              );
            }
            if (column === "twitter" && row.twitter) {
              const handle = String(row.twitter).replace("@", "");
              return (
                <Button asChild variant="secondary" size="sm">
                  <a
                    href={`https://twitter.com/${handle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Twitter
                    <span className="sr-only"> of {row.name}</span>
                  </a>
                </Button>
              );
            }
            return <span>{row[column] || "—"}</span>;
          }}
          customActionRender={(row) => {
            const person = people.find(({ key }) => key === row.id);
            if (!person) return null;
            return (
              <div className="flex justify-center gap-1">
                <RowActionButton
                  icon={Pencil}
                  label="Edit person"
                  onClick={() => setEditing(person)}
                />
                <RowActionButton
                  icon={Trash2}
                  label="Remove person"
                  tone="destructive"
                  onClick={() =>
                    onChange({
                      peopleToFollow: people.filter((item) => item !== person),
                    })
                  }
                />
              </div>
            );
          }}
        />
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onAddBlog}>
            Add top blog
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setEditing("new")}
          >
            Add person to follow
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onManageTasks}
          >
            Manage Tasks
          </Button>
        </div>
      </CardContent>

      {editing && (
        <EntryDialog
          title={editing === "new" ? "Add person to follow" : "Edit person"}
          fields={[
            { name: "name", label: "Name", placeholder: "Full name" },
            {
              name: "designation",
              label: "Designation",
              placeholder: "e.g. Product designer",
            },
            {
              name: "twitter",
              label: "Twitter handle",
              placeholder: "@twitter_handle",
            },
          ]}
          initial={editing === "new" ? EMPTY_FOLLOW : editing}
          onSave={({ name, designation, twitter }) =>
            save({ name, designation, twitter })
          }
          onClose={() => setEditing(null)}
        />
      )}
    </Card>
  );
}

interface QuickLinksSectionProps {
  group: InterestGroupDetail;
  draft: GroupDraft;
  /** The next session's meeting, if it has one. */
  meetingLink?: string | null;
}

export function QuickLinksSection({
  group,
  draft,
  meetingLink,
}: QuickLinksSectionProps) {
  const people = [
    ...draft.leads.map((person) => ({ ...person, role: "Community Lead" })),
    ...draft.mentors.map((person) => ({ ...person, role: "Mentor" })),
    ...draft.thinktank.map((person) => ({ ...person, role: "Think Tank" })),
  ];
  const { visible, pager } = useCardPages(people, 6);
  const facts = [
    { label: "Office hours", value: draft.officeHours || "Not set" },
    { label: "Members", value: group.members?.toLocaleString() },
    { label: "Current status", value: group.status },
  ].filter(({ value }) => value);

  return (
    <Card className="gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Quick links and people</CardTitle>
        <CardDescription>
          Learners who need help reach out to the leads or think tank members.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <dl className="flex flex-wrap gap-x-6 gap-y-2">
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-sm font-semibold first-letter:uppercase wrap-anywhere">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        {(draft.resource || meetingLink) && (
          <div className="flex flex-wrap gap-2">
            {draft.resource && (
              <Button asChild variant="outline" size="sm">
                <a
                  href={draft.resource}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open resources
                </a>
              </Button>
            )}
            {meetingLink && (
              <Button asChild variant="outline" size="sm">
                <a href={meetingLink} target="_blank" rel="noopener noreferrer">
                  Join meeting
                </a>
              </Button>
            )}
          </div>
        )}
        {people.length > 0 && (
          <ul className="divide-y divide-border rounded-2xl border border-border px-3">
            {visible.map((person) => {
              const links = [
                ...(person.email
                  ? [{ label: "Email", href: `mailto:${person.email}` }]
                  : []),
                ...buildSocialLinks(person.socials),
              ];
              return (
                <li
                  key={`${person.role}-${person.muid}`}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5"
                >
                  <Avatar className="size-9">
                    <AvatarImage
                      src={person.picture ?? undefined}
                      alt=""
                      className="object-cover"
                    />
                    <AvatarFallback className="bg-brand-blue/10 text-xs font-bold text-brand-blue">
                      {person.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1 basis-40">
                    <Link
                      href={`/profile/${person.muid}`}
                      prefetch={false}
                      className="text-sm font-semibold wrap-anywhere hover:text-brand-blue"
                    >
                      {person.name}
                    </Link>
                    <p className="text-xs text-muted-foreground wrap-anywhere">
                      {person.role} · {person.muid}
                    </p>
                  </div>
                  <div className="flex flex-wrap">
                    {links.map(({ label, href }) => (
                      <Button
                        key={label}
                        asChild
                        variant="link"
                        size="sm"
                        className="px-2"
                      >
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {label}
                          <span className="sr-only"> of {person.name}</span>
                        </a>
                      </Button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <CardPager {...pager} label="team members" />
      </CardContent>
    </Card>
  );
}
