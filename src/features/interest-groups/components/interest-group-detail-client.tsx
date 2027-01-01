/**
 * Interest Group Detail Client Component
 *
 * 📍 src/features/interest-groups/components/interest-group-detail-client.tsx
 *
 * Cover, heading and one tab per kind of content. Tabs with nothing in them
 * are left out.
 */

"use client";

import {
  BookOpen,
  Calendar,
  Clock,
  Link2,
  type LucideIcon,
  Sparkle,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MarkdownRenderer } from "@/components/ui/markdown-renderer";
import {
  isNotFoundError,
  QueryErrorState,
} from "@/components/ui/query-error-state";
import { RemoteImage } from "@/components/ui/remote-image";
import { Skeleton } from "@/components/ui/skeleton";
import { StateDisplay } from "@/components/ui/state-display";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CardPager, useCardPages } from "@/features/shared";
import { formatContentDate } from "@/features/weekly-twitches/lib/format-date";
import { cn } from "@/lib/utils";
import { useInterestGroupDetail } from "../hooks";
import { getClusterStyle } from "../lib/cluster";
import type { InterestGroupDetail } from "../schemas/interest-groups.schema";
import { IGIcon } from "./ig-icon";
import {
  IgCommunityPartners,
  IgImpactProjects,
  IgSponsorChip,
} from "./ig-sponsor-and-projects";
import {
  buildSocialLinks,
  PersonCard,
  type PersonCardProps,
  PersonPhoto,
  PersonRow,
} from "./person-card";

/** Community partners are built but stay hidden until their media is ready. */
const ARE_PARTNERS_READY = false;

const LIST_SIZE = 5;
const PEOPLE_SIZE = 12;
const STACK_SIZE = 5;

type Session = NonNullable<InterestGroupDetail["media_content_links"]>[number];

interface InterestGroupDetailClientProps {
  /**
   * Learning circles section. Passed in by the page because importing the
   * learning-circle feature here would create a circular dependency.
   */
  learningCircles?: ReactNode;
  /** How many circles there are, for the tab. */
  circleCount?: ReactNode;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-w-0 space-y-3 rounded-2xl border border-border bg-card p-4">
      <h2 className="text-base font-bold text-foreground">{title}</h2>
      {children}
    </section>
  );
}

function ChipList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className="rounded-2xl bg-muted px-3 py-1 text-sm text-foreground wrap-anywhere"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

function LinkRow({
  icon: Icon,
  title,
  detail,
  action,
}: {
  icon: LucideIcon;
  title: ReactNode;
  detail?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
        <Icon className="size-5" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1 basis-32">
        <p className="text-sm font-semibold text-foreground wrap-anywhere">
          {title}
        </p>
        {detail && (
          <p className="text-sm text-muted-foreground wrap-anywhere">
            {detail}
          </p>
        )}
      </div>
      {action}
    </li>
  );
}

function OutsideLink({
  href,
  about,
  children,
}: {
  href: string;
  about: string;
  children: string;
}) {
  return (
    <Button asChild variant="outline" size="sm">
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
        <span className="sr-only"> {about} (opens in a new tab)</span>
      </a>
    </Button>
  );
}

function SessionRow({ session }: { session: Session }) {
  return (
    <LinkRow
      icon={Calendar}
      title={session.title}
      detail={
        <span className="flex flex-wrap items-center gap-2">
          {session.date && formatContentDate(session.date)}
          {session.status && (
            <Badge
              variant={session.status === "ongoing" ? "success" : "secondary"}
              className="capitalize"
            >
              {session.status}
            </Badge>
          )}
        </span>
      }
      action={
        session.link && (
          <OutsideLink href={session.link} about={session.title}>
            Join Meeting
          </OutsideLink>
        )
      }
    />
  );
}

function LeadsSection({
  leads,
}: {
  leads: NonNullable<InterestGroupDetail["leads"]>;
}) {
  const { visible, pager } = useCardPages(leads, LIST_SIZE);
  if (leads.length === 0) return null;
  return (
    <Section title="Community Leads">
      <ul className="divide-y divide-border">
        {visible.map((person, index) => (
          <PersonRow
            key={person.muid ?? person.full_name ?? index}
            {...person}
            position="Lead"
          />
        ))}
      </ul>
      <CardPager label="leads" {...pager} />
    </Section>
  );
}

function BlogsSection({
  blogs,
}: {
  blogs: NonNullable<InterestGroupDetail["top_blogs"]>;
}) {
  const { visible, pager } = useCardPages(blogs, LIST_SIZE);
  if (blogs.length === 0) return null;
  return (
    <Section title="Top Blogs">
      <ul className="divide-y divide-border">
        {visible.map((blog) => (
          <LinkRow
            key={blog.url}
            icon={BookOpen}
            title={blog.title}
            action={
              <OutsideLink href={blog.url} about={blog.title}>
                Read Article
              </OutsideLink>
            }
          />
        ))}
      </ul>
      <CardPager label="blogs" {...pager} />
    </Section>
  );
}

function PeopleGrid({
  title,
  people,
}: {
  title: string;
  people: PersonCardProps[];
}) {
  const { visible, pager } = useCardPages(people, PEOPLE_SIZE);
  if (people.length === 0) return null;
  return (
    <section aria-label={title} className="space-y-4">
      <h2 className="text-lg font-bold text-foreground sm:text-xl">{title}</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visible.map((person) => (
          <li key={`${person.tag}-${person.muid ?? person.name}`}>
            <PersonCard {...person} />
          </li>
        ))}
      </ul>
      <CardPager label={title} {...pager} />
    </section>
  );
}

type Member = NonNullable<InterestGroupDetail["mentors"]>[number];

const toCard =
  (tag: string) =>
  (person: Member): PersonCardProps => ({
    name: person.full_name || "—",
    muid: person.muid,
    picture: person.profile_pic,
    detail: person.muid,
    tag,
    links: buildSocialLinks(person.socials),
  });

function PeopleTab({ group }: { group: InterestGroupDetail }) {
  const mentorsAndFollows: PersonCardProps[] = [
    ...(group.mentors ?? []).map(toCard("Mentor")),
    ...(group.people_to_follow ?? []).map((person) => ({
      name: person.name,
      muid: undefined,
      picture: undefined,
      detail: person.designation,
      tag: "To follow",
      links: person.twitter
        ? [
            {
              href: `https://twitter.com/${person.twitter.replace("@", "")}`,
              label: person.twitter,
            },
          ]
        : [],
    })),
  ];

  return (
    <div className="space-y-6">
      <PeopleGrid
        title="People to Follow and Mentors"
        people={mentorsAndFollows}
      />
      <PeopleGrid
        title="Think Tank"
        people={(group.thinktank ?? []).map(toCard("Think tank"))}
      />
    </div>
  );
}

function OfficeHoursTab({
  schedule,
  sessions,
}: {
  schedule?: string | null;
  sessions: Session[];
}) {
  const { visible, pager } = useCardPages(sessions, LIST_SIZE);
  return (
    <Section title="Office Hours Sessions">
      <ul className="divide-y divide-border">
        {schedule && (
          <LinkRow icon={Clock} title="Usual time" detail={schedule} />
        )}
        {visible.map((session) => (
          <SessionRow key={session.id} session={session} />
        ))}
      </ul>
      <CardPager label="sessions" {...pager} />
      <Button asChild variant="outline" size="sm">
        <Link href="/dashboard/weekly-twitches">View All Office Hours</Link>
      </Button>
    </Section>
  );
}

function AboutTab({
  group,
  nextSession,
  circlesHref,
}: {
  group: InterestGroupDetail;
  nextSession?: Session;
  /** Undefined for visitors, who can't open the circle list. */
  circlesHref?: string;
}) {
  const prerequisites = group.prerequisites ?? [];
  const careers = group.career_opportunities ?? [];
  const blogs = group.top_blogs ?? [];
  // Shown as photos here; the People tab names everyone.
  const thinkTank = group.thinktank ?? [];
  const hasMain =
    group.about || prerequisites.length || careers.length || blogs.length;
  const hasQuickLinks = group.office_hours || group.resource || nextSession;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-3">
      <div className="min-w-0 space-y-4 lg:col-span-2">
        {!hasMain && (
          <StateDisplay
            variant="no-results"
            className="rounded-2xl border border-border bg-card"
            title="This group is just getting started"
            description="Its leads are still writing the details."
            action={
              circlesHref ? (
                <Button asChild>
                  <Link href={circlesHref}>See learning circles</Link>
                </Button>
              ) : undefined
            }
          />
        )}
        {group.about && (
          <Section title="About">
            <MarkdownRenderer content={group.about} className="text-sm" />
          </Section>
        )}
        {(prerequisites.length > 0 || careers.length > 0) && (
          <div
            className={cn(
              "grid gap-4",
              prerequisites.length > 0 &&
                careers.length > 0 &&
                "sm:grid-cols-2",
            )}
          >
            {prerequisites.length > 0 && (
              <Section title="Prerequisites">
                <ChipList items={prerequisites} />
              </Section>
            )}
            {careers.length > 0 && (
              <Section title="Career Opportunities">
                <ChipList items={careers} />
              </Section>
            )}
          </div>
        )}
        <BlogsSection blogs={blogs} />
      </div>

      <div className="min-w-0 space-y-4">
        {hasQuickLinks && (
          <Section title="Quick Links">
            <ul className="divide-y divide-border">
              {group.office_hours && (
                <LinkRow
                  icon={Clock}
                  title="Office Hours"
                  detail={group.office_hours}
                />
              )}
              {group.resource && (
                <LinkRow
                  icon={Link2}
                  title="Resources"
                  action={
                    <OutsideLink href={group.resource} about="the resources">
                      Open
                    </OutsideLink>
                  }
                />
              )}
              {nextSession && <SessionRow session={nextSession} />}
            </ul>
          </Section>
        )}
        <LeadsSection leads={group.leads ?? []} />
        {thinkTank.length > 0 && (
          <Section title="Think Tank">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2" aria-hidden="true">
                {thinkTank.slice(0, STACK_SIZE).map((person, index) => (
                  <PersonPhoto
                    key={person.muid ?? person.full_name ?? index}
                    name={person.full_name || "—"}
                    picture={person.profile_pic}
                    className="border-2 border-card"
                  />
                ))}
              </div>
              <p className="text-sm text-foreground">
                {thinkTank.length}{" "}
                {thinkTank.length === 1 ? "member" : "members"}
              </p>
            </div>
          </Section>
        )}
        <Section title="Need help?">
          <p className="text-sm text-muted-foreground">
            Have questions? Reach out to the leads or think tank members.
          </p>
        </Section>
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <Skeleton className="h-36 rounded-3xl sm:h-52" />
      <Skeleton className="h-44 rounded-3xl" />
      <Skeleton className="h-11 w-full max-w-md rounded-full" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </div>
  );
}

export function InterestGroupDetailClient({
  learningCircles,
  circleCount,
}: InterestGroupDetailClientProps) {
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const { data, isLoading, error, refetch } = useInterestGroupDetail(id || "");
  const group = data?.response?.interestGroup;

  const back = (
    <BackLink href="/dashboard/interest-groups">Interest Groups</BackLink>
  );

  if (!group) {
    return (
      <div className="w-full space-y-4">
        {back}
        {isLoading ? (
          <DetailSkeleton />
        ) : error && !isNotFoundError(error) ? (
          <QueryErrorState
            title="We couldn't load this interest group"
            error={error}
            onRetry={() => refetch()}
          />
        ) : (
          <StateDisplay
            variant="not-found"
            titleAs="h1"
            title="We can't find this interest group"
            description="It may have been renamed."
            action={
              <Button asChild>
                <Link href="/dashboard/interest-groups">
                  All interest groups
                </Link>
              </Button>
            }
          />
        )}
      </div>
    );
  }

  const cluster = getClusterStyle(group.category);
  const sessions = (group.media_content_links ?? []).filter(
    (link) =>
      link.content_type === "office_hours" && link.status !== "completed",
  );
  const nextSession =
    sessions.find((session) => session.status === "ongoing") ?? sessions[0];
  const peopleCount =
    (group.mentors?.length ?? 0) +
    (group.people_to_follow?.length ?? 0) +
    (group.thinktank?.length ?? 0);
  const projects = group.impact_projects ?? [];

  return (
    <div className="w-full space-y-4">
      {back}

      {group.cover_image && (
        <div className="relative h-36 overflow-hidden rounded-3xl empty:hidden sm:h-52">
          <RemoteImage
            src={group.cover_image}
            alt=""
            fill
            priority
            className="object-cover"
          />
        </div>
      )}

      <header className="flex flex-col gap-4 rounded-3xl bg-brand-blue/5 bg-[radial-gradient(circle_at_85%_60%,color-mix(in_oklab,var(--brand-blue)_35%,transparent),transparent_45%)] p-5 sm:flex-row sm:items-center sm:justify-between md:px-7 md:py-6">
        <div className="min-w-0 space-y-3">
          <h1 className="font-display text-3xl font-bold text-foreground wrap-anywhere">
            {group.name}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            {group.category && (
              <Badge
                variant="secondary"
                className={cn("gap-1.5", cluster?.chipClass)}
              >
                {cluster && (
                  <span
                    aria-hidden="true"
                    className={cn("size-1.5 rounded-full", cluster.dotClass)}
                  />
                )}
                {cluster?.label ?? group.category}
              </Badge>
            )}
            {group.code && <Badge variant="secondary">{group.code}</Badge>}
            {group.status && (
              <Badge
                variant={
                  group.status.toLowerCase() === "active"
                    ? "success"
                    : "secondary"
                }
                className="capitalize"
              >
                {group.status}
              </Badge>
            )}
            <IgSponsorChip
              isSponsored={group.is_sponsored}
              name={group.sponsor_company_name}
              logo={group.sponsor_company_logo}
            />
          </div>
          {group.members != null && (
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">
                {group.members.toLocaleString()}
              </strong>{" "}
              {group.members === 1 ? "member" : "members"}
            </p>
          )}
        </div>
        <div className="relative self-end sm:mr-8 sm:self-center">
          <Sparkle
            aria-hidden="true"
            className="absolute top-2 -left-12 size-5 fill-foreground text-foreground"
          />
          <Sparkle
            aria-hidden="true"
            className="absolute -top-2 -right-8 size-7 fill-foreground text-foreground"
          />
          <IGIcon
            key={group.id}
            src={group.icon_image ?? group.icon}
            size={112}
            className={cn("rounded-3xl border-0", cluster?.chipClass)}
          />
        </div>
      </header>

      <Tabs key={group.id} defaultValue="about" className="gap-4">
        <TabsList className="justify-start overflow-x-auto">
          <TabsTrigger value="about">About</TabsTrigger>
          {learningCircles && (
            <TabsTrigger value="circles">
              Learning Circles {circleCount}
            </TabsTrigger>
          )}
          {peopleCount > 0 && (
            <TabsTrigger value="people">
              People ({peopleCount.toLocaleString()})
            </TabsTrigger>
          )}
          {projects.length > 0 && (
            <TabsTrigger value="projects">
              Impact projects ({projects.length.toLocaleString()})
            </TabsTrigger>
          )}
          {sessions.length > 0 && (
            <TabsTrigger value="office-hours">Office hours</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="about">
          <AboutTab
            group={group}
            nextSession={nextSession}
            circlesHref={
              learningCircles
                ? `/dashboard/interest-groups/${group.id}/learning-circles`
                : undefined
            }
          />
        </TabsContent>
        {learningCircles && (
          <TabsContent value="circles">{learningCircles}</TabsContent>
        )}
        {peopleCount > 0 && (
          <TabsContent value="people">
            <PeopleTab group={group} />
          </TabsContent>
        )}
        {projects.length > 0 && (
          <TabsContent value="projects">
            <IgImpactProjects projects={projects} />
          </TabsContent>
        )}
        {sessions.length > 0 && (
          <TabsContent value="office-hours">
            <OfficeHoursTab schedule={group.office_hours} sessions={sessions} />
          </TabsContent>
        )}
      </Tabs>

      {ARE_PARTNERS_READY && (
        <IgCommunityPartners partners={group.community_partners ?? []} />
      )}
    </div>
  );
}
